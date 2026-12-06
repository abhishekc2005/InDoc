import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
    const requiredEnvConfigured = Boolean(
        process.env.DATABASE_URL &&
            process.env.CLERK_SECRET_KEY &&
            process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
    );

    if (!requiredEnvConfigured) {
        return NextResponse.json(
            {
                status: "degraded",
                reason: "Missing required runtime configuration",
                timestamp: new Date().toISOString(),
            },
            {
                status: 503,
                headers: { "Cache-Control": "no-store" },
            }
        );
    }

    return NextResponse.json(
        {
            status: "ok",
            uptime: Math.floor(process.uptime()),
            timestamp: new Date().toISOString(),
        },
        {
            status: 200,
            headers: { "Cache-Control": "no-store" },
        }
    );
}
