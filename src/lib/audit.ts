import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";

export interface AuditLogInput {
    action: string;
    entity: string;
    entityId?: string | null;
    userId?: string | null;
    userEmail?: string | null;
    userRole?: string | null;
    details?: Record<string, unknown> | null;
    ipAddress?: string | null;
    userAgent?: string | null;
}

const REDACTED_KEYS = new Set([
    "password",
    "oldPassword",
    "newPassword",
    "token",
    "secret",
    "recaptcha_secret_key",
    "no_hp_pelapor",
    "no_hp",
]);

function sanitizeDetails(details?: Record<string, unknown> | null) {
    if (!details) return undefined;
    const clean: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(details)) {
        if (REDACTED_KEYS.has(key)) {
            clean[key] = "[REDACTED]";
        } else {
            clean[key] = value;
        }
    }
    return clean;
}

async function resolveRequestMeta() {
    try {
        const h = await headers();
        const forwardedFor = h.get("x-forwarded-for");
        const ip = forwardedFor
            ? forwardedFor.split(",")[0].trim()
            : h.get("x-real-ip") || "unknown";
        const userAgent = h.get("user-agent") || null;
        return { ip, userAgent };
    } catch {
        return { ip: null, userAgent: null };
    }
}

/**
 * Mencatat aktivitas penting ke tabel audit_logs secara non-blocking.
 * Kegagalan pencatatan tidak menggagalkan transaksi utama, tetapi tetap dicatat di stderr.
 */
export async function writeAuditLog(input: AuditLogInput): Promise<void> {
    try {
        const meta = input.ipAddress !== undefined || input.userAgent !== undefined
            ? { ip: input.ipAddress ?? null, userAgent: input.userAgent ?? null }
            : await resolveRequestMeta();

        await prisma.auditLog.create({
            data: {
                action: input.action,
                entity: input.entity,
                entity_id: input.entityId ?? null,
                user_id: input.userId ?? null,
                user_email: input.userEmail ?? null,
                user_role: input.userRole ?? null,
                ip_address: meta.ip ? meta.ip.slice(0, 64) : null,
                user_agent: meta.userAgent ? meta.userAgent.slice(0, 512) : null,
                details: sanitizeDetails(input.details) as any,
            },
        });
    } catch (err) {
        console.error("[AUDIT_LOG_ERROR]", err);
    }
}
