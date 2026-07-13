import { z } from "zod";

export const LaporanSchema = z.object({
    jenis: z.enum(["pengaduan", "wbs", "asn"]),
    judul: z.string().min(5).max(200),
    uraian: z.string().min(50),
    opd_id: z.string().min(1, "Harap pilih OPD/Instansi"),
    opd_spesifik: z.string().optional(),
    tanggal_kejadian: z.string(),
    is_anonim: z.boolean().default(false),
    nama_pelapor: z.string().optional(),
    no_hp_pelapor: z.string().min(10, "Nomor WhatsApp tidak valid"),
});

export type LaporanFormData = z.infer<typeof LaporanSchema>;
