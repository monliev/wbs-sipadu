"use server";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-utils";

export async function getAdminStats() {
    await requireAdmin();
    const total = await prisma.laporan.count({ where: { is_deleted: false } });
    const menunggu = await prisma.laporan.count({ where: { status: "menunggu", is_deleted: false } });
    const proses = await prisma.laporan.count({ where: { status: "proses", is_deleted: false } });
    const selesai = await prisma.laporan.count({ where: { status: "selesai", is_deleted: false } });

    const perKategori = await prisma.laporan.groupBy({
        by: ["jenis"],
        where: { is_deleted: false },
        _count: { _all: true }
    });

    return {
        total,
        menunggu,
        proses,
        selesai,
        perKategori: perKategori.map(k => ({ name: k.jenis, value: k._count._all })),
    };
}

export async function getAllLaporan(filter?: any, showDeleted: boolean = false) {
    const session = await requireAdmin();
    const role = (session.user as any).role;
    const opdId = (session.user as any).opd_id;

    let finalFilter: any = {
        is_deleted: showDeleted,
        ...(filter || {})
    };

    if (role === "asn") {
        if (!opdId) {
            // ASN with no assigned OPD sees nothing
            return [];
        }
        finalFilter = {
            ...finalFilter,
            opd_id: opdId
        };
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

    const current = await prisma.laporan.findUnique({
        where: { id },
        select: { status: true }
    });

    if (!current) throw new Error("Laporan tidak ditemukan");

    return await prisma.laporan.update({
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
}
