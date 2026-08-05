"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const messageSchema = z.object({
    laporanId: z.string().uuid(),
    text: z.string().min(1).max(1000),
});

const nudgeSchema = z.object({
    laporanId: z.string().uuid(),
});

const ratingSchema = z.object({
    laporanId: z.string().uuid(),
    rating: z.number().min(1).max(5),
    review: z.string().max(500),
});

// Simple in-memory rate limiter (per IP would be better, but this is a start)
const rateLimitMap = new Map<string, number>();

async function checkRateLimit(key: string, limitMs: number) {
    const { getClientIp } = require("@/lib/rate-limit");
    const ip = await getClientIp();
    const compositeKey = `${key}:${ip}`;
    
    const now = Date.now();
    const last = rateLimitMap.get(compositeKey) || 0;
    if (now - last < limitMs) {
        throw new Error("Terlalu banyak permintaan. Silakan coba lagi nanti.");
    }
    rateLimitMap.set(compositeKey, now);
}

import { verifyTrackingToken } from "@/lib/auth-utils";

export async function getPublicReportDetail(kode: string, token: string) {
    // Rate Limiting: Maksimal 30x pelacakan per 15 menit per IP
    const { checkRateLimit: checkIPRateLimit } = require("@/lib/rate-limit");
    await checkIPRateLimit("public-tracking", 30, 15 * 60 * 1000, "Terlalu banyak permintaan pelacakan. Harap coba lagi dalam 15 menit.");

    if (!token) {
        throw new Error("Akses ditolak: Token pelacakan wajib disertakan.");
    }

    // Ambil nomor HP pelapor untuk validasi token
    const reportInfo = await prisma.laporan.findFirst({
        where: { kode, is_deleted: false },
        select: { no_hp_pelapor: true }
    });

    if (!reportInfo) return null;

    const { decrypt } = require("@/lib/crypto");
    const decryptedNoHp = decrypt(reportInfo.no_hp_pelapor);

    // Verifikasi validitas token
    const isValid = verifyTrackingToken(kode, decryptedNoHp, token);
    if (!isValid) {
        throw new Error("Akses ditolak: Token tidak valid untuk laporan ini.");
    }

    return await prisma.laporan.findUnique({
        where: { kode },
        select: {
            id: true,
            kode: true,
            judul: true,
            uraian: true,
            status: true,
            created_at: true,
            last_nudge_at: true,
            rating: true,
            ulasan: true,
            is_anonim: true,
            nama_pelapor: true,
            sla_deadline: true,
            opd: {
                select: { nama: true, singkatan: true }
            },
            pesan: {
                where: { is_internal: false },
                orderBy: { created_at: "asc" },
                select: {
                    id: true,
                    teks: true,
                    created_at: true,
                    user_id: true,
                    file_url: true,
                    file_name: true
                }
            },
            lampiran: {
                select: {
                    id: true,
                    nama_file: true,
                    url_storage: true,
                    ukuran_bytes: true,
                    mime_type: true
                }
            }
        }
    });
}


export async function sendPublicMessage(laporanId: string, text: string, fileUrl?: string, fileName?: string) {
    const validated = messageSchema.parse({ laporanId, text });
    await checkRateLimit("public-chat-global", 3000); // Cooldown 3 detik secara global per IP untuk mencegah spamming chat

    const message = await prisma.pesan.create({
        data: {
            laporan_id: validated.laporanId,
            user_id: null,
            teks: validated.text,
            file_url: fileUrl || null,
            file_name: fileName || null,
            is_internal: false
        }
    });

    revalidatePath("/laporan/cek");
    return message;
}

export async function nudgeReport(laporanId: string) {
    const validated = nudgeSchema.parse({ laporanId });

    const report = await prisma.laporan.findUnique({
        where: { id: validated.laporanId },
        select: { last_nudge_at: true, kode: true }
    });

    if (!report) throw new Error("Laporan tidak ditemukan");

    // Cooldown check: 24 hours
    if (report.last_nudge_at) {
        const diff = Date.now() - report.last_nudge_at.getTime();
        const hours24 = 24 * 60 * 60 * 1000;
        if (diff < hours24) {
            throw new Error("Anda hanya dapat meminta update sekali setiap 24 jam.");
        }
    }

    await prisma.laporan.update({
        where: { id: laporanId },
        data: { last_nudge_at: new Date() }
    });

    // Create Notification for assigned petugas or overall admins
    await prisma.notifikasi.create({
        data: {
            laporan_id: laporanId,
            jenis: "NUDGE",
            isi: `Pelapor meminta update terbaru untuk laporan ${report.kode}.`,
        }
    });

    revalidatePath("/laporan/cek");
    return { success: true };
}

export async function submitReportRating(laporanId: string, rating: number, review: string) {
    const validated = ratingSchema.parse({ laporanId, rating, review });
    await checkRateLimit(`rating-${laporanId}`, 60000); // 1 min cooldown

    await prisma.laporan.update({
        where: { id: validated.laporanId },
        data: {
            rating: validated.rating,
            ulasan: validated.review,
            status: "selesai" // Ensure it stays finished
        }
    });

    revalidatePath("/laporan/cek");
    return { success: true };
}
