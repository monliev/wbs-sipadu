"use server";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-utils";
import { writeAuditLog } from "@/lib/audit";

export async function getAllReportsForExport() {
    const session = await requireAdmin();
    const role = (session.user as any).role;
    const opdId = (session.user as any).opd_id;

    const whereClause: any = { is_deleted: false };
    if (role === "asn") {
        if (!opdId) return [];
        whereClause.opd_id = opdId;
    }

    const reports = await prisma.laporan.findMany({
        where: whereClause,
        include: {
            opd: {
                select: { nama: true, singkatan: true }
            }
        },
        orderBy: { created_at: 'desc' }
    });

    await writeAuditLog({
        action: "REPORT_EXPORTED",
        entity: "laporan",
        userId: (session.user as any).id,
        userEmail: session.user?.email,
        userRole: role,
        details: { count: reports.length, scopedOpdId: role === "asn" ? opdId : null },
    });

    return reports.map(r => ({
        kode: r.kode,
        judul: r.judul,
        pelapor: r.is_anonim ? "Anonim" : (r.nama_pelapor || "Anonim"),
        opd: r.opd.singkatan || r.opd.nama,
        status: r.status,
        tanggal: r.created_at.toISOString(),
        jenis: r.jenis
    }));
}
