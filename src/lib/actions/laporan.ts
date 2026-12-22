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

    const prefix = `TRG-${year}-`;
    const encryptedNoHp = require("@/lib/crypto").encrypt(validated.no_hp_pelapor);
    let laporan: any = null;

    for (let attempt = 0; attempt < 5; attempt++) {
        const lastReport = await prisma.laporan.findFirst({
            where: { kode: { startsWith: prefix } },
            orderBy: { kode: "desc" },
            select: { kode: true }
        });
        const lastSeq = lastReport ? parseInt(lastReport.kode.slice(prefix.length), 10) || 0 : 0;
        const sequence = (lastSeq + 1 + attempt).toString().padStart(4, "0");
        const kode = `${prefix}${sequence}`;

        try {
            laporan = await prisma.laporan.create({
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
                    no_hp_pelapor: encryptedNoHp,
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
            break;
        } catch (err: any) {
            if (err?.code === "P2002" && attempt < 4) {
                continue;
            }
            throw err;
        }
    }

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
