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

const trackingRateLimit = new Map<string, { attempts: number; lastAttempt: number }>();

export async function verifyTrackingAccess(kode: string, noHp: string) {
    const { headers } = require("next/headers");
    const headerList = await headers();
    const ip = headerList.get("x-forwarded-for")?.split(",")[0] || "unknown";

    const now = Date.now();
    const rateData = trackingRateLimit.get(ip) || { attempts: 0, lastAttempt: 0 };

    // Reset limit jika sudah lewat 1 menit
    if (now - rateData.lastAttempt > 60000) {
        rateData.attempts = 0;
    }

    if (rateData.attempts >= 5) {
        return { success: false, error: "Batas pencarian tercapai. Harap tunggu 1 menit sebelum mencoba lagi." };
    }

    rateData.attempts += 1;
    rateData.lastAttempt = now;
    trackingRateLimit.set(ip, rateData);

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

