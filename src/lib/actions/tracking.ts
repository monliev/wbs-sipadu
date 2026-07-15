"use server";

import { prisma } from "@/lib/prisma";

import { generateTrackingToken } from "@/lib/auth-utils";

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

export async function verifyTrackingAccess(kode: string, noHp: string) {
    if (!kode || !noHp) {
        return { success: false, error: "Kode laporan dan nomor WhatsApp wajib diisi." };
    }

    const report = await prisma.laporan.findUnique({
        where: { kode: kode.trim().toUpperCase() },
        select: { no_hp_pelapor: true }
    });

    if (!report) {
        return { success: false, error: "Laporan dengan kode tersebut tidak ditemukan." };
    }

    const { decrypt } = require("@/lib/crypto");
    const decryptedNoHp = decrypt(report.no_hp_pelapor);

    const cleanNoHpInput = noHp.replace(/\D/g, "");
    const cleanNoHpDb = decryptedNoHp.replace(/\D/g, "");

    // Cek kecocokan nomor HP (bisa berupa akhiran atau kecocokan penuh)
    // Untuk toleransi format (+62 atau 08), minimal cocok 9 digit terakhir
    const isMatched = cleanNoHpInput === cleanNoHpDb || 
                      (cleanNoHpInput.length >= 9 && cleanNoHpDb.endsWith(cleanNoHpInput)) ||
                      (cleanNoHpDb.length >= 9 && cleanNoHpInput.endsWith(cleanNoHpDb));

    if (!isMatched) {
        return { success: false, error: "Nomor WhatsApp tidak cocok dengan nomor pelapor laporan ini." };
    }

    const token = generateTrackingToken(kode.trim().toUpperCase(), decryptedNoHp);

    return { success: true, token };
}

