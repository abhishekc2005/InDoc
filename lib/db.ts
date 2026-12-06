import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

let schemaInitPromise: Promise<void> | null = null;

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