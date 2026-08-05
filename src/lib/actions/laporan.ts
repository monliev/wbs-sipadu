"use server";

import { prisma } from "@/lib/prisma";
import { LaporanFormData, LaporanSchema } from "@/types/laporan";
import { revalidatePath } from "next/cache";
import { nanoid } from "nanoid";
import { notifyNewReport } from "./notifikasi";

export async function createLaporan(data: LaporanFormData, lampiran: Array<{ url: string; name: string; size: number; type: string }> = []) {
    // Rate Limiting: Maksimal 5 laporan per 30 menit per IP
    const { checkRateLimit } = require("@/lib/rate-limit");
    await checkRateLimit("create-report", 5, 30 * 60 * 1000, "Batas pengiriman laporan tercapai. Maksimal 5 laporan per 30 menit.");

    const validated = LaporanSchema.parse(data);
    const year = new Date().getFullYear();

    // Simple sequence for MVP (ideally use a DB sequence or count)
    const count = await prisma.laporan.count({
        where: {
            created_at: {
                gte: new Date(`${year}-01-01`),
            }
        }
    });

    const sequence = (count + 1).toString().padStart(4, "0");
    const kode = `TRG-${year}-${sequence}`;

    // Set 7 work days deadline
    const slaDeadline = new Date();
    let addedDays = 0;
    while (addedDays < 7) {
        slaDeadline.setDate(slaDeadline.getDate() + 1);
        const day = slaDeadline.getDay();
        if (day !== 0 && day !== 6) { // Skip Sat/Sun
            addedDays++;
        }
    }

    const laporan = await prisma.laporan.create({
        data: {
            kode,
            jenis: validated.jenis,
            judul: validated.judul,
            uraian: validated.uraian,
            opd_id: parseInt(validated.opd_id),
            opd_spesifik: validated.opd_spesifik,
            tanggal_kejadian: new Date(validated.tanggal_kejadian),
            is_anonim: validated.is_anonim,
            nama_pelapor: validated.nama_pelapor,
            no_hp_pelapor: require("@/lib/crypto").encrypt(validated.no_hp_pelapor),
            sla_deadline: slaDeadline,
            status: "menunggu",
            lampiran: {
                create: lampiran.map(file => ({
                    nama_file: file.name,
                    url_storage: file.url,
                    ukuran_bytes: file.size,
                    mime_type: file.type
                }))
            }
        }
    });

    revalidatePath("/admin");

    // Non-blocking notification
    notifyNewReport(laporan).catch(err => console.error("Notification failed:", err));

    const { generateTrackingToken } = require("@/lib/auth-utils");
    const token = generateTrackingToken(laporan.kode, laporan.no_hp_pelapor);

    return { success: true, kode: laporan.kode, token };
}

export async function getOPDs() {
    return await prisma.oPD.findMany({
        where: { is_aktif: true },
        orderBy: { nama: "asc" }
    });
}
