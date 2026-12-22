"use server";

import { prisma } from "@/lib/prisma";
import { requirePimpinan } from "@/lib/auth-utils";

export interface AuditLogFilter {
    search?: string;
    action?: string;
    limit?: number;
}

export async function getAuditLogs(filter: AuditLogFilter = {}) {
    await requirePimpinan();

    const limit = Math.min(Math.max(filter.limit ?? 100, 1), 500);
    const where: any = {};

    if (filter.action && filter.action !== "all") {
        where.action = filter.action;
    }

    if (filter.search?.trim()) {
        const q = filter.search.trim();
        where.OR = [
            { action: { contains: q } },
            { entity: { contains: q } },
            { entity_id: { contains: q } },
            { user_email: { contains: q } },
            { ip_address: { contains: q } },
        ];
    }

    const logs = await prisma.auditLog.findMany({
        where,
        orderBy: { created_at: "desc" },
        take: limit,
    });

    return logs.map((log) => ({
        ...log,
        created_at: log.created_at.toISOString(),
    }));
}
