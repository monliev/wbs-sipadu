"use server";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-utils";
import { writeAuditLog } from "@/lib/audit";

export async function getAdminStats() {
    const session = await requireAdmin();
    const role = (session.user as any).role;
    const opdId = (session.user as any).opd_id;

    const baseWhere: any = { is_deleted: false };
    if (role === "asn") {
        if (!opdId) {
            return { total: 0, menunggu: 0, proses: 0, selesai: 0, ditolak: 0, overdue: 0, perKategori: [] };
        }
        baseWhere.opd_id = opdId;
    }

    const total = await prisma.laporan.count({ where: baseWhere });
    const menunggu = await prisma.laporan.count({ where: { ...baseWhere, status: "menunggu" } });
    const proses = await prisma.laporan.count({ where: { ...baseWhere, status: "proses" } });
    const selesai = await prisma.laporan.count({ where: { ...baseWhere, status: "selesai" } });
    const ditolak = await prisma.laporan.count({ where: { ...baseWhere, status: "ditolak" } });
    const overdue = await prisma.laporan.count({
        where: {
            ...baseWhere,
            status: { notIn: ["selesai", "ditolak"] },
            sla_deadline: { lt: new Date() },
        },
    });

    const perKategori = await prisma.laporan.groupBy({
        by: ["jenis"],
        where: baseWhere,
        _count: { _all: true }
    });

    return {
        total,
        menunggu,
        proses,
        selesai,
        ditolak,
        overdue,
        perKategori: perKategori.map(k => ({ name: k.jenis, value: k._count._all })),
    };
}

export async function getAllLaporan(showDeleted: boolean = false) {
    const session = await requireAdmin();
    const role = (session.user as any).role;
    const opdId = (session.user as any).opd_id;

    let finalFilter: any = {
        is_deleted: showDeleted
    };

    if (role === "asn") {
        if (!opdId) {
            // ASN with no assigned OPD sees nothing
            return [];
        }
        finalFilter.opd_id = opdId;
    }

    return await prisma.laporan.findMany({
        where: finalFilter,
        include: { opd: true },
        orderBy: { created_at: "desc" }
    });
}


export async function updateLaporanStatus(id: string, status: any, catatan?: string) {
    const session = await requireAdmin();
    const userId = (session.user as any).id;
    const role = (session.user as any).role;
    const opdId = (session.user as any).opd_id;

    const current = await prisma.laporan.findUnique({
        where: { id },
        select: { status: true, opd_id: true }
    });

    if (!current) throw new Error("Laporan tidak ditemukan");
    if (role === "asn" && current.opd_id !== opdId) {
        throw new Error("Unauthorized: Anda tidak berhak mengubah status laporan dari OPD lain.");
    }

    const updated = await prisma.laporan.update({
        where: { id },
        data: {
            status,
            riwayat: {
                create: {
                    status_lama: current.status,
                    status_baru: status,
                    catatan,
                    changed_by: userId,
                }
            }
        }
    });

    await writeAuditLog({
        action: "REPORT_STATUS_UPDATED",
        entity: "laporan",
        entityId: id,
        userId,
        userEmail: session.user?.email,
        userRole: role,
        details: { from: current.status, to: status },
    });

    return updated;
}
