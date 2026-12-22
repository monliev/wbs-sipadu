import { NextResponse } from "next/server";
import { access, constants } from "fs/promises";
import { join } from "path";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

/**
 * Health check endpoint untuk monitoring uptime VPS / reverse proxy.
 * Tidak membocorkan kredensial, host DB, atau variabel environment.
 */
export async function GET() {
    const startedAt = Date.now();
    let dbStatus: "ok" | "error" = "ok";
    let uploadsStatus: "ok" | "warning" = "ok";

    try {
        await prisma.$queryRaw`SELECT 1`;
    } catch {
        dbStatus = "error";
    }

    try {
        const uploadDir = join(process.cwd(), "uploads");
        await access(uploadDir, constants.R_OK | constants.W_OK);
    } catch {
        uploadsStatus = "warning";
    }

    const healthy = dbStatus === "ok";
    const latencyMs = Date.now() - startedAt;

    return NextResponse.json(
        {
            status: healthy ? "ok" : "degraded",
            timestamp: new Date().toISOString(),
            uptimeSeconds: Math.floor(process.uptime()),
            latencyMs,
            checks: {
                database: dbStatus,
                uploads: uploadsStatus,
            },
        },
        {
            status: healthy ? 200 : 503,
            headers: {
                "Cache-Control": "no-store, no-cache, must-revalidate",
            },
        }
    );
}
