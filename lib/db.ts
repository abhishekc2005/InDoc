import dns from "node:dns";
import https from "node:https";
import { neon, neonConfig, type NeonQueryFunction } from "@neondatabase/serverless";

// Prefer IPv4 when ISP/hotspot IPv6 routing stalls or times out
dns.setDefaultResultOrder("ipv4first");

const FALLBACK_DNS_SERVERS = ["8.8.8.8", "1.1.1.1"];
const DNS_CACHE_TTL_MS = 5 * 60 * 1000;
let cachedFallbackIp: { host: string; ip: string; expiresAt: number } | null = null;
let schemaInitPromise: Promise<void> | null = null;

function isRetryableNetworkError(error: unknown): boolean {
    const err = error as {
        code?: string;
        cause?: { code?: string; errors?: Array<{ code?: string }> };
    };
    const codes = [
        err?.code,
        err?.cause?.code,
        ...(err?.cause?.errors?.map((e) => e?.code) ?? []),
    ];
    return codes.some(
        (code) =>
            code === "ENOTFOUND" ||
            code === "EAI_AGAIN" ||
            code === "UND_ERR_CONNECT_TIMEOUT" ||
            code === "ETIMEDOUT" ||
            code === "ECONNREFUSED"
    );
}

async function resolveIpv4Fallback(hostname: string): Promise<string> {
    if (
        cachedFallbackIp &&
        cachedFallbackIp.host === hostname &&
        cachedFallbackIp.expiresAt > Date.now()
    ) {
        return cachedFallbackIp.ip;
    }

    const resolver = new dns.Resolver();
    resolver.setServers(FALLBACK_DNS_SERVERS);

    const addresses = await new Promise<string[]>((resolve, reject) => {
        resolver.resolve4(hostname, (err, addrs) => {
            if (err || !addrs?.length) {
                reject(err ?? new Error(`No IPv4 address found for ${hostname}`));
                return;
            }
            resolve(addrs);
        });
    });

    cachedFallbackIp = {
        host: hostname,
        ip: addresses[0],
        expiresAt: Date.now() + DNS_CACHE_TTL_MS,
    };
    return addresses[0];
}

async function httpsRequestWithIp(
    targetUrl: URL,
    ip: string,
    init?: RequestInit
): Promise<Response> {
    const headers = new Headers(init?.headers);
    if (!headers.has("host")) {
        headers.set("host", targetUrl.host);
    }

    const headerRecord: Record<string, string> = {};
    headers.forEach((value, key) => {
        headerRecord[key] = value;
    });

    const body =
        typeof init?.body === "string" || init?.body instanceof Uint8Array
            ? init.body
            : init?.body != null
              ? String(init.body)
              : undefined;

    return await new Promise<Response>((resolve, reject) => {
        const req = https.request(
            {
                host: ip,
                port: targetUrl.port ? Number(targetUrl.port) : 443,
                path: `${targetUrl.pathname}${targetUrl.search}`,
                method: init?.method ?? "GET",
                headers: headerRecord,
                servername: targetUrl.hostname,
                timeout: 15000,
            },
            (res) => {
                const chunks: Buffer[] = [];
                res.on("data", (chunk: Buffer) => chunks.push(chunk));
                res.on("end", () => {
                    const responseHeaders = new Headers();
                    for (const [key, val] of Object.entries(res.headers)) {
                        if (Array.isArray(val)) {
                            for (const item of val) responseHeaders.append(key, item);
                        } else if (typeof val === "string") {
                            responseHeaders.set(key, val);
                        }
                    }
                    const buffer = Buffer.concat(chunks);
                    resolve(
                        new Response(buffer, {
                            status: res.statusCode ?? 200,
                            statusText: res.statusMessage ?? "",
                            headers: responseHeaders,
                        })
                    );
                });
            }
        );

        req.on("timeout", () => {
            req.destroy(new Error("Neon HTTPS request timed out"));
        });
        req.on("error", reject);

        if (body !== undefined) {
            req.write(body);
        }
        req.end();
    });
}

async function fetchWithDnsFallback(
    input: RequestInfo | URL,
    init?: RequestInit
): Promise<Response> {
    const urlStr = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
    const targetUrl = new URL(urlStr);

    // If system DNS previously failed for this host, use cached IPv4 immediately
    if (
        cachedFallbackIp &&
        cachedFallbackIp.host === targetUrl.hostname &&
        cachedFallbackIp.expiresAt > Date.now()
    ) {
        try {
            return await httpsRequestWithIp(targetUrl, cachedFallbackIp.ip, init);
        } catch {
            cachedFallbackIp = null;
        }
    }

    try {
        return await fetch(input, init);
    } catch (error) {
        if (!isRetryableNetworkError(error)) {
            throw error;
        }
        const ip = await resolveIpv4Fallback(targetUrl.hostname);
        return await httpsRequestWithIp(targetUrl, ip, init);
    }
}

neonConfig.fetchFunction = fetchWithDnsFallback;

async function ensureSchema(sql: NeonQueryFunction<false, false>) {
    if (!schemaInitPromise) {
        schemaInitPromise = (async () => {
            try {
                const [check] = await sql`
                    SELECT
                        to_regclass('public.users') IS NOT NULL AS has_users,
                        to_regclass('public.pdf_summaries') IS NOT NULL AS has_summaries,
                        to_regclass('public.payments') IS NOT NULL AS has_payments
                `;

                if (check?.has_users && check?.has_summaries && check?.has_payments) {
                    return;
                }

                await sql`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`;

                await sql`
                    CREATE TABLE IF NOT EXISTS users (
                        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
                        email VARCHAR(255) UNIQUE NOT NULL,
                        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                        full_name VARCHAR(255),
                        customer_id VARCHAR(255) UNIQUE,
                        price_id VARCHAR(255),
                        status VARCHAR(50) DEFAULT 'inactive'
                    )
                `;

                await sql`
                    CREATE TABLE IF NOT EXISTS pdf_summaries (
                        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
                        user_id VARCHAR(255) NOT NULL,
                        original_file_url TEXT NOT NULL,
                        summary_text TEXT NOT NULL,
                        status VARCHAR(50) DEFAULT 'completed',
                        title TEXT,
                        file_name TEXT,
                        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
                    )
                `;

                await sql`
                    CREATE TABLE IF NOT EXISTS payments (
                        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
                        amount INTEGER NOT NULL,
                        status VARCHAR(255) NOT NULL,
                        stripe_payment_id VARCHAR(255) UNIQUE NOT NULL,
                        price_id VARCHAR(255) NOT NULL,
                        user_email VARCHAR(255) NOT NULL REFERENCES users(email),
                        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
                    )
                `;

                await sql`
                    CREATE OR REPLACE FUNCTION update_updated_at_column()
                    RETURNS TRIGGER AS $$
                    BEGIN
                        NEW.updated_at = CURRENT_TIMESTAMP;
                        RETURN NEW;
                    END;
                    $$ LANGUAGE plpgsql
                `;

                await sql`
                    DO $$
                    BEGIN
                        IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_users_updated_at') THEN
                            CREATE TRIGGER update_users_updated_at
                            BEFORE UPDATE ON users
                            FOR EACH ROW
                            EXECUTE FUNCTION update_updated_at_column();
                        END IF;
                        IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_pdf_summaries_updated_at') THEN
                            CREATE TRIGGER update_pdf_summaries_updated_at
                            BEFORE UPDATE ON pdf_summaries
                            FOR EACH ROW
                            EXECUTE FUNCTION update_updated_at_column();
                        END IF;
                        IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_payments_updated_at') THEN
                            CREATE TRIGGER update_payments_updated_at
                            BEFORE UPDATE ON payments
                            FOR EACH ROW
                            EXECUTE FUNCTION update_updated_at_column();
                        END IF;
                    END
                    $$
                `;
            } catch (error) {
                schemaInitPromise = null;
                throw error;
            }
        })();
    }

    await schemaInitPromise;
}

export async function getDBConnection() {
    if (!process.env.DATABASE_URL) {
        throw new Error("Neon database URL is not defined");
    }

    const sql = neon(process.env.DATABASE_URL);
    await ensureSchema(sql);
    return sql;
}