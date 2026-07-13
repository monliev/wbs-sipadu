"use server";

import { prisma } from "@/lib/prisma";

export async function getLaporanByKode(kode: string) {
    return await prisma.laporan.findUnique({
        where: { kode },
        include: {
            opd: true,
            riwayat: {
                orderBy: { created_at: "asc" }
            },
            pesan: {
                where: { is_internal: false },
                orderBy: { created_at: "asc" }
            }
        }
    });
}
