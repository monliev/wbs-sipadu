"use server";

import { prisma } from "@/lib/prisma";

const FONNTE_TOKEN = process.env.FONNTE_TOKEN;
const FONNTE_API_URL = "https://api.fonnte.com/send";

/**
 * Mengirim pesan WhatsApp via Fonnte API
 * @param target Nomor WhatsApp (format: 62812xxxx)
 * @param message Isi pesan
 */
export async function sendWhatsApp(target: string, message: string) {
    if (!FONNTE_TOKEN) {
        console.warn("⚠️ FONNTE_TOKEN tidak ditemukan. WhatsApp hanya simulasi (log).");
        console.log(`[WA SIMULATION] To: ${target} | Msg: ${message}`);
        return { success: true, status: "simulated" };
    }

    try {
        const response = await fetch(FONNTE_API_URL, {
            method: "POST",
            headers: {
                "Authorization": FONNTE_TOKEN,
            },
            body: new URLSearchParams({
                target: target,
                message: message,
                countryCode: "62", // Default Indonesia
            }),
        });

        const result = await response.json();

        if (result.status) {
            return { success: true, id: result.id };
        } else {
            console.error("Fonnte Error:", result.reason);
            return { success: false, error: result.reason };
        }
    } catch (error) {
        console.error("WhatsApp Send Error:", error);
        return { success: false, error: "Network error" };
    }
}

/**
 * Mendapatkan riwayat notifikasi sistem
 */
export async function getNotificationLog() {
    await requireStaff();
    return await prisma.notifikasi.findMany({
        orderBy: { created_at: "desc" },
        take: 50,
        include: {
            laporan: {
                select: { kode: true, judul: true }
            }
        }
    });
}

import { generateTrackingToken, requireStaff } from "@/lib/auth-utils";

/**
 * Fungsi pembantu untuk mengirim notifikasi laporan baru
 */
export async function notifyNewReport(laporan: any) {
    const baseUrl = process.env.NEXTAUTH_URL || "https://wbs.inspektorat.trenggalekkab.go.id";
    const { decrypt } = require("@/lib/crypto");
    const decryptedNoHp = decrypt(laporan.no_hp_pelapor);
    
    const token = generateTrackingToken(laporan.kode, decryptedNoHp);
    const trackingLink = `${baseUrl}/laporan/cek?kode=${laporan.kode}&token=${token}`;
    const sapaan = laporan.is_anonim || !laporan.nama_pelapor ? "Pelapor" : laporan.nama_pelapor;
    const msg = `Halo ${sapaan},\n\nLaporan Anda dengan kode *${laporan.kode}* telah kami terima.\n\nJudul: ${laporan.judul}\nStatus: Menunggu Verifikasi\n\nAnda dapat mengecek progres secara berkala melalui tautan pelacakan langsung berikut:\n${trackingLink}\n\nTerima kasih.`;

    // Save to DB log
    const log = await prisma.notifikasi.create({
        data: {
            laporan_id: laporan.id,
            jenis: "REPORT_CREATED",
            isi: msg,
        }
    });

    // Send WhatsApp
    const waResult = await sendWhatsApp(decryptedNoHp, msg);

    if (waResult.success) {
        await prisma.notifikasi.update({
            where: { id: log.id },
            data: { status_kirim: true }
        });
    }

    return waResult;
}

/**
 * Fungsi pembantu untuk notifikasi perubahan status
 */
export async function notifyStatusChange(laporan: any, oldStatus: string, newStatus: string, notes: string) {
    const baseUrl = process.env.NEXTAUTH_URL || "https://wbs.inspektorat.trenggalekkab.go.id";
    const { decrypt } = require("@/lib/crypto");
    const decryptedNoHp = decrypt(laporan.no_hp_pelapor);

    const token = generateTrackingToken(laporan.kode, decryptedNoHp);
    const trackingLink = `${baseUrl}/laporan/cek?kode=${laporan.kode}&token=${token}`;

    const msg = `UPDATE SIPADU: Laporan *${laporan.kode}* Anda telah berubah status dari ${oldStatus} menjadi *${newStatus.toUpperCase()}*.\n\nCatatan Petugas:\n"${notes}"\n\nUntuk melihat rincian riwayat lengkap, silakan kunjungi:\n${trackingLink}\n\nTerima kasih.`;

    const log = await prisma.notifikasi.create({
        data: {
            laporan_id: laporan.id,
            jenis: "STATUS_CHANGE",
            isi: msg,
        }
    });

    const waResult = await sendWhatsApp(decryptedNoHp, msg);

    if (waResult.success) {
        await prisma.notifikasi.update({
            where: { id: log.id },
            data: { status_kirim: true }
        });
    }

    return waResult;
}

