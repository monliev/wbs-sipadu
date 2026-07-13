"use server";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-utils";

export async function getAllReportsForExport() {
    await requireAdmin();
    const reports = await prisma.laporan.findMany({
        include: {
            opd: {
                select: { nama: true, singkatan: true }
            }
        },
        orderBy: { created_at: 'desc' }
    });

    return reports.map(r => ({
        kode: r.kode,
        judul: r.judul,
        pelapor: r.nama_pelapor,
        opd: r.opd.singkatan || r.opd.nama,
        status: r.status,
        tanggal: r.created_at.toISOString(),
        jenis: r.jenis
    }));
}
