"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Shield, Clock, CheckCircle2, AlertCircle, MessageSquare, User, FileText, Send, Image as ImageIcon, ChevronRight, Paperclip, X, Trash2, Printer, Loader2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { updateReportStatus, sendAdminMessage, getAssignableStaf, assignReportPetugas, deleteLaporan } from "@/lib/actions/admin-detail";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";


const STATUS_NOTE_TEMPLATES: Record<string, string[]> = {
    menunggu: [
        "Laporan Anda telah kami terima dan masuk dalam antrean verifikasi petugas Inspektorat.",
    ],
    verifikasi: [
        "Laporan Anda sedang dalam tahap verifikasi awal kelengkapan data dan bukti pendukung oleh tim Inspektorat.",
        "Kami sedang memvalidasi kesesuaian informasi dan kewenangan instansi terkait atas laporan yang Anda sampaikan.",
    ],
    klarifikasi: [
        "Mohon kesediaan Anda melengkapi bukti atau keterangan tambahan terkait waktu, lokasi, dan pihak yang terlibat melalui kolom pesan di halaman pelacakan.",
        "Tim Inspektorat membutuhkan klarifikasi lanjutan atas laporan Anda. Silakan balas melalui fitur pesan dengan menjaga kerahasiaan data.",
    ],
    proses: [
        "Laporan Anda telah memenuhi syarat dan saat ini sedang dalam tahap pemeriksaan/tindak lanjut oleh tim Inspektorat.",
        "Tim auditor/pemeriksa telah ditugaskan untuk menindaklanjuti substansi laporan Anda sesuai ketentuan yang berlaku.",
    ],
    selesai: [
        "Tindak lanjut atas laporan Anda telah selesai dilaksanakan oleh Inspektorat Kabupaten Trenggalek. Terima kasih atas partisipasi Anda.",
        "Pemeriksaan telah selesai dan hasil tindak lanjut telah dilaporkan kepada pimpinan untuk proses administrasi lebih lanjut. Terima kasih atas kepedulian Anda.",
    ],
    ditolak: [
        "Mohon maaf, laporan belum dapat ditindaklanjuti karena data dan bukti pendukung belum mencukupi. Anda dapat mengajukan laporan baru dengan informasi yang lebih lengkap.",
        "Laporan tidak termasuk dalam lingkup kewenangan Inspektorat Kabupaten Trenggalek sehingga tidak dapat diproses lebih lanjut.",
    ],
};

const STATUS_OPTIONS = [
    { value: "menunggu", label: "Menunggu" },
    { value: "verifikasi", label: "Verifikasi" },
    { value: "klarifikasi", label: "Klarifikasi" },
    { value: "proses", label: "Diproses" },
    { value: "selesai", label: "Selesai" },
    { value: "ditolak", label: "Ditolak" },
];

export default function AdminReportDetail({ report, currentUserId, currentUserRole }: { report: any, currentUserId: string, currentUserRole: string }) {
    const usedStatuses = new Set<string>([
        report.status,
        ...(report.riwayat || []).flatMap((item: any) =>
            item.status_lama !== item.status_baru ? [item.status_lama, item.status_baru] : [item.status_baru]
        ),
    ]);

    const nextAvailableStatus =
        STATUS_OPTIONS.find((opt) => !usedStatuses.has(opt.value))?.value || report.status;

    const [status, setStatus] = useState(nextAvailableStatus);
    const [statusNotes, setStatusNotes] = useState(
        nextAvailableStatus !== report.status ? (STATUS_NOTE_TEMPLATES[nextAvailableStatus]?.[0] || "") : ""
    );
    const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

    useEffect(() => {
        const currentUsed = new Set<string>([
            report.status,
            ...(report.riwayat || []).flatMap((item: any) =>
                item.status_lama !== item.status_baru ? [item.status_lama, item.status_baru] : [item.status_baru]
            ),
        ]);
        const nextOpt = STATUS_OPTIONS.find((opt) => !currentUsed.has(opt.value))?.value || report.status;
        setStatus(nextOpt);
        setStatusNotes(nextOpt !== report.status ? (STATUS_NOTE_TEMPLATES[nextOpt]?.[0] || "") : "");
    }, [report.id, report.status, report.riwayat?.length]);

    const allTemplateStrings = new Set(Object.values(STATUS_NOTE_TEMPLATES).flat());

    const handleStatusChange = (nextStatus: string) => {
        setStatus(nextStatus);
        const nextTemplates = STATUS_NOTE_TEMPLATES[nextStatus] || [];
        if (nextTemplates.length > 0 && (!statusNotes.trim() || allTemplateStrings.has(statusNotes.trim()))) {
            setStatusNotes(nextTemplates[0]);
        }
    };
    const [message, setMessage] = useState("");
    const [isSendingMessage, setIsSendingMessage] = useState(false);
    const [attachedFile, setAttachedFile] = useState<{ url: string; name: string } | null>(null);
    const [uploading, setUploading] = useState(false);

    // Staf Assignment State
    const [stafList, setStafList] = useState<any[]>([]);
    const [assignedStafId, setAssignedStafId] = useState(report.petugas_id || "none");
    const [isAssigning, setIsAssigning] = useState(false);

    // Delete Modal State (Secure Delete for Pimpinan)
    const router = useRouter();
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [confirmKodeInput, setConfirmKodeInput] = useState("");
    const [deleteReason, setDeleteReason] = useState("");
    const [isDeleting, setIsDeleting] = useState(false);

    // PDF Export Progress State (mencegah multiple click/download)
    const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
    const [pdfProgress, setPdfProgress] = useState(0);
    const [pdfStage, setPdfStage] = useState("");

    const handleDeleteReport = async () => {
        if (confirmKodeInput.trim() !== report.kode) {
            toast.error("Kode konfirmasi tidak cocok dengan kode laporan.");
            return;
        }
        if (!deleteReason.trim() || deleteReason.trim().length < 3) {
            toast.error("Harap isi alasan penghapusan laporan (minimal 3 karakter).");
            return;
        }

        setIsDeleting(true);
        try {
            const res = await deleteLaporan(report.id, confirmKodeInput.trim(), deleteReason.trim());
            if (res.success) {
                toast.success(`Laporan ${report.kode} telah berhasil dihapus secara permanen.`);
                setIsDeleteModalOpen(false);
                router.push("/admin/laporan");
            }
        } catch (err: any) {
            toast.error(err.message || "Gagal menghapus laporan.");
        } finally {
            setIsDeleting(false);
        }
    };


    useEffect(() => {
        if (currentUserRole === "pimpinan") {
            getAssignableStaf()
                .then(setStafList)
                .catch(err => console.error("Gagal memuat daftar staf:", err));
        }
    }, [currentUserRole]);

    const handleAssignPetugas = async (value: string) => {
        setIsAssigning(true);
        const targetId = value === "none" ? null : value;
        try {
            await assignReportPetugas(report.id, targetId);
            setAssignedStafId(value);
            toast.success("Petugas penanggung jawab berhasil diperbarui.");
            router.refresh();
        } catch (error) {
            toast.error("Gagal menugaskan petugas.");
        } finally {
            setIsAssigning(false);
        }
    };

    const handlePrintForAtasan = async () => {
        if (isGeneratingPdf) return;
        setIsGeneratingPdf(true);
        setPdfProgress(5);
        setPdfStage("Menyiapkan lembar disposisi...");
        try {
            const { default: jsPDF } = await import("jspdf");
            const { default: autoTable } = await import("jspdf-autotable");
            setPdfProgress(15);

            const doc = new jsPDF() as any;

            // Kop Surat Resmi
            doc.setFont("helvetica", "bold");
            doc.setFontSize(14);
            doc.text("INSPEKTORAT KABUPATEN TRENGGALEK", 105, 16, { align: "center" });
            doc.setFontSize(9);
            doc.setFont("helvetica", "normal");
            doc.text("Sistem Informasi Pengaduan & Whistleblowing Terpadu (SIPADU)", 105, 22, { align: "center" });
            doc.setLineWidth(0.6);
            doc.line(15, 26, 195, 26);

            // Judul Dokumen
            doc.setFont("helvetica", "bold");
            doc.setFontSize(11);
            doc.text("LEMBAR PENERUSAN LAPORAN PENGADUAN KE PIMPINAN", 105, 34, { align: "center" });
            doc.setFont("helvetica", "italic");
            doc.setFontSize(8);
            doc.text("Dokumen Rahasia - Hanya untuk kepentingan disposisi dan tindak lanjut internal", 105, 39, { align: "center" });
            doc.setFont("helvetica", "normal");
            doc.text(`Dicetak pada: ${format(new Date(), "dd MMMM yyyy HH:mm", { locale: idLocale })}`, 15, 46);

            const instansiText = report.opd_spesifik
                ? `${report.opd?.nama || "-"} (Spesifik: ${report.opd_spesifik})`
                : report.opd?.nama || "-";

            // Identitas pelapor disembunyikan pada cetakan fisik demi keamanan WBS
            const identitasPelapor = report.is_anonim
                ? "ANONIM (Identitas & kontak dilindungi pada dokumen cetak)"
                : `${report.nama_pelapor || "-"} (Kontak: ${report.no_hp_pelapor || "-"})`;

            autoTable(doc, {
                startY: 49,
                head: [["INFORMASI LAPORAN", "DETAIL"]],
                body: [
                    ["Kode Laporan", report.kode || "-"],
                    ["Status Saat Ini", String(report.status || "-").toUpperCase()],
                    ["Kategori / Jenis", String(report.jenis || "-").toUpperCase()],
                    ["Judul Laporan", report.judul || "-"],
                    ["Instansi Terkait", instansiText],
                    ["Tanggal Kejadian", report.tanggal_kejadian ? format(new Date(report.tanggal_kejadian), "dd MMMM yyyy", { locale: idLocale }) : "-"],
                    ["Tanggal Masuk", format(new Date(report.created_at), "dd MMMM yyyy HH:mm", { locale: idLocale })],
                    ["Batas SLA", format(new Date(report.sla_deadline), "dd MMMM yyyy", { locale: idLocale })],
                    ["Petugas Ditugaskan", report.petugas?.nama || "Belum ditugaskan"],
                    ["Pelapor", identitasPelapor],
                ],
                theme: "grid",
                headStyles: { fillColor: [30, 41, 59], fontSize: 8.5 },
                styles: { fontSize: 8.5, cellPadding: 2.5 },
                columnStyles: {
                    0: { cellWidth: 48, fontStyle: "bold", fillColor: [248, 250, 252] },
                    1: { cellWidth: 132 },
                },
            });

            let currentY = (doc.lastAutoTable?.finalY || 120) + 6;

            // Uraian Lengkap
            autoTable(doc, {
                startY: currentY,
                head: [["URAIAN PENGADUAN"]],
                body: [[report.uraian || "-"]],
                theme: "grid",
                headStyles: { fillColor: [30, 41, 59], fontSize: 8.5 },
                styles: { fontSize: 8.5, cellPadding: 3 },
            });

            currentY = (doc.lastAutoTable?.finalY || currentY + 20) + 6;

            // Daftar Lampiran (tanpa URL akses agar aman saat dicetak)
            if (report.lampiran?.length > 0) {
                autoTable(doc, {
                    startY: currentY,
                    head: [["NO", "NAMA LAMPIRAN BUKTI", "TIPE", "UKURAN"]],
                    body: report.lampiran.map((file: any, idx: number) => [
                        idx + 1,
                        file.nama_file || "-",
                        file.mime_type || "-",
                        `${((file.ukuran_bytes || 0) / 1024).toFixed(1)} KB`,
                    ]),
                    theme: "grid",
                    headStyles: { fillColor: [71, 85, 105], fontSize: 8 },
                    styles: { fontSize: 8, cellPadding: 2 },
                    columnStyles: { 0: { cellWidth: 12, halign: "center" } },
                });
                currentY = (doc.lastAutoTable?.finalY || currentY + 20) + 6;
            }

            // Riwayat Status & Penanganan
            if (report.riwayat?.length > 0) {
                autoTable(doc, {
                    startY: currentY,
                    head: [["WAKTU", "PERUBAHAN STATUS", "CATATAN", "OLEH"]],
                    body: report.riwayat.map((item: any) => [
                        format(new Date(item.created_at), "dd/MM/yyyy HH:mm"),
                        `${item.status_lama} -> ${item.status_baru}`,
                        item.catatan || "-",
                        item.user?.nama || "-",
                    ]),
                    theme: "grid",
                    headStyles: { fillColor: [71, 85, 105], fontSize: 8 },
                    styles: { fontSize: 7.5, cellPadding: 2 },
                });
                currentY = (doc.lastAutoTable?.finalY || currentY + 20) + 8;
            }

            // Pastikan ruang cukup untuk kolom Disposisi & Tanda Tangan
            if (currentY > 225) {
                doc.addPage();
                currentY = 20;
            }

            autoTable(doc, {
                startY: currentY,
                head: [["DISPOSISI / ARAHAN PIMPINAN (DIISI MANUAL)"]],
                body: [[
                    "[  ] Tindak lanjuti / Pemeriksaan    [  ] Minta klarifikasi pelapor    [  ] Koordinasi OPD    [  ] Arsip / Ditolak\n\n" +
                    "Catatan / Arahan:\n\n\n\n"
                ]],
                theme: "grid",
                headStyles: {
                    fillColor: [255, 255, 255],
                    textColor: [15, 23, 42],
                    lineColor: [100, 116, 139],
                    lineWidth: 0.25,
                    fontSize: 8.5,
                },
                styles: { fontSize: 8.5, cellPadding: 3, minCellHeight: 34, lineColor: [148, 163, 184], lineWidth: 0.2 },
            });

            currentY = (doc.lastAutoTable?.finalY || currentY + 40) + 12;

            doc.setFont("helvetica", "normal");
            doc.setFontSize(9);
            doc.text("Diajukan oleh Admin / Petugas,", 45, currentY, { align: "center" });
            doc.text("Pimpinan / Inspektur,", 160, currentY, { align: "center" });

            doc.text("(______________________________)", 45, currentY + 22, { align: "center" });
            doc.text("(______________________________)", 160, currentY + 22, { align: "center" });

            // Sertakan lampiran gambar (JPG/PNG) pada halaman tambahan
            const imageAttachments = (report.lampiran || []).filter((file: any) =>
                file.mime_type === "image/jpeg" || file.mime_type === "image/png" || /\.(jpe?g|png)$/i.test(file.nama_file || "")
            );
            const pdfAttachments = (report.lampiran || []).filter((file: any) =>
                file.mime_type === "application/pdf" || /\.pdf$/i.test(file.nama_file || "")
            );

            for (let i = 0; i < imageAttachments.length; i++) {
                const file = imageAttachments[i];
                setPdfStage(`Menyematkan gambar ${i + 1}/${imageAttachments.length}: ${file.nama_file || "Gambar"}`);
                setPdfProgress(25 + Math.round(((i + 0.5) / Math.max(1, imageAttachments.length + pdfAttachments.length)) * 50));
                try {
                    const res = await fetch(file.url_storage);
                    if (!res.ok) continue;
                    const blob = await res.blob();
                    const dataUrl = await new Promise<string>((resolve, reject) => {
                        const reader = new FileReader();
                        reader.onload = () => resolve(String(reader.result));
                        reader.onerror = () => reject(new Error("Gagal membaca gambar"));
                        reader.readAsDataURL(blob);
                    });

                    const dims = await new Promise<{ w: number; h: number }>((resolve, reject) => {
                        const img = new Image();
                        img.onload = () => resolve({ w: img.naturalWidth || 1, h: img.naturalHeight || 1 });
                        img.onerror = () => reject(new Error("Gagal memuat dimensi gambar"));
                        img.src = dataUrl;
                    });

                    doc.addPage();
                    doc.setFont("helvetica", "bold");
                    doc.setFontSize(10);
                    doc.text(`LAMPIRAN BUKTI ${i + 1}: ${file.nama_file || "Gambar"}`, 15, 16);
                    doc.setFont("helvetica", "normal");
                    doc.setFontSize(8);
                    doc.text(`Kode Laporan: ${report.kode}  |  Ukuran: ${((file.ukuran_bytes || 0) / 1024).toFixed(1)} KB`, 15, 22);

                    const maxW = 180;
                    const maxH = 245;
                    const ratio = Math.min(maxW / dims.w, maxH / dims.h);
                    const renderW = dims.w * ratio;
                    const renderH = dims.h * ratio;
                    const offsetX = 15 + (maxW - renderW) / 2;
                    const imgFormat = file.mime_type === "image/png" || /\.png$/i.test(file.nama_file || "") ? "PNG" : "JPEG";

                    doc.addImage(dataUrl, imgFormat, offsetX, 28, renderW, renderH);
                } catch (imgErr) {
                    console.error("Gagal menyematkan lampiran gambar:", file.nama_file, imgErr);
                }
            }

            // Final pass via pdf-lib: gabungkan lampiran PDF + tambahkan watermark & keterangan di setiap halaman
            setPdfStage("Memuat modul penggabung PDF...");
            setPdfProgress(75);
            const { PDFDocument, StandardFonts, rgb, degrees } = await import("pdf-lib");
            const basePdfBytes = doc.output("arraybuffer");
            const mergedPdf = await PDFDocument.load(basePdfBytes);

            if (pdfAttachments.length > 0) {
                const failedPdfs: any[] = [];

                for (let i = 0; i < pdfAttachments.length; i++) {
                    const file = pdfAttachments[i];
                    setPdfStage(`Menggabungkan PDF ${i + 1}/${pdfAttachments.length}: ${file.nama_file || "Dokumen"}`);
                    setPdfProgress(75 + Math.round(((i + 0.5) / pdfAttachments.length) * 15));
                    try {
                        const res = await fetch(file.url_storage);
                        if (!res.ok) {
                            failedPdfs.push(file);
                            continue;
                        }
                        const pdfBytes = await res.arrayBuffer();
                        const srcPdf = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
                        const copiedPages = await mergedPdf.copyPages(srcPdf, srcPdf.getPageIndices());
                        for (const page of copiedPages) {
                            mergedPdf.addPage(page);
                        }
                    } catch (pdfErr) {
                        console.error("Gagal menggabungkan lampiran PDF:", file.nama_file, pdfErr);
                        failedPdfs.push(file);
                    }
                }

                if (failedPdfs.length > 0) {
                    const fallbackDoc = new jsPDF() as any;
                    fallbackDoc.setFont("helvetica", "bold");
                    fallbackDoc.setFontSize(10);
                    fallbackDoc.text("LAMPIRAN PDF YANG GAGAL DIGABUNG OTOMATIS", 15, 16);
                    fallbackDoc.setFont("helvetica", "normal");
                    fallbackDoc.setFontSize(8.5);
                    fallbackDoc.text(
                        "File berikut gagal dibaca atau terenkripsi. Silakan unduh dan lampirkan secara manual dari panel SIPADU:",
                        15,
                        23,
                        { maxWidth: 180 }
                    );
                    autoTable(fallbackDoc, {
                        startY: 32,
                        head: [["NO", "NAMA FILE PDF", "UKURAN"]],
                        body: failedPdfs.map((file: any, idx: number) => [
                            idx + 1,
                            file.nama_file || "-",
                            `${((file.ukuran_bytes || 0) / 1024).toFixed(1)} KB`,
                        ]),
                        theme: "grid",
                        headStyles: { fillColor: [248, 250, 252], textColor: [15, 23, 42], lineColor: [148, 163, 184], lineWidth: 0.2, fontSize: 8.5 },
                        styles: { fontSize: 8.5, cellPadding: 2.5 },
                        columnStyles: { 0: { cellWidth: 14, halign: "center" } },
                    });
                    const fallbackPdf = await PDFDocument.load(fallbackDoc.output("arraybuffer"));
                    const fallbackPages = await mergedPdf.copyPages(fallbackPdf, fallbackPdf.getPageIndices());
                    for (const page of fallbackPages) {
                        mergedPdf.addPage(page);
                    }
                }
            }

            // Tambahkan watermark diagonal halus & keterangan lampiran di setiap halaman
            setPdfStage("Menambahkan watermark dan nomor halaman...");
            setPdfProgress(92);
            const fontBold = await mergedPdf.embedFont(StandardFonts.HelveticaBold);
            const fontRegular = await mergedPdf.embedFont(StandardFonts.Helvetica);
            const allPages = mergedPdf.getPages();
            const totalPages = allPages.length;
            const watermarkText = `RAHASIA - LAMPIRAN PENGADUAN ${report.kode}`;
            const captionText = `Lampiran Pengaduan ${report.kode} | Inspektorat Kab. Trenggalek (Dokumen Internal)`;

            allPages.forEach((page, index) => {
                const { width, height } = page.getSize();
                const wmSize = Math.min(28, Math.max(16, width * 0.042));
                const wmWidth = fontBold.widthOfTextAtSize(watermarkText, wmSize);

                // Diagonal watermark di tengah halaman (opacity halus agar isi tetap jelas terbaca)
                page.drawText(watermarkText, {
                    x: width / 2 - (wmWidth * Math.cos((35 * Math.PI) / 180)) / 2,
                    y: height / 2 - (wmWidth * Math.sin((35 * Math.PI) / 180)) / 2,
                    size: wmSize,
                    font: fontBold,
                    color: rgb(0.45, 0.48, 0.52),
                    opacity: 0.12,
                    rotate: degrees(35),
                });

                // Keterangan di header atas & nomor halaman di footer bawah
                page.drawText(captionText, {
                    x: 24,
                    y: height - 16,
                    size: 7.5,
                    font: fontRegular,
                    color: rgb(0.35, 0.38, 0.42),
                    opacity: 0.85,
                });

                const pageLabel = `Hal. ${index + 1} / ${totalPages}`;
                const labelW = fontRegular.widthOfTextAtSize(pageLabel, 7.5);
                page.drawText(pageLabel, {
                    x: width - labelW - 24,
                    y: 12,
                    size: 7.5,
                    font: fontRegular,
                    color: rgb(0.35, 0.38, 0.42),
                    opacity: 0.85,
                });
            });

            setPdfStage("Menyiapkan unduhan PDF...");
            setPdfProgress(98);
            const mergedBytes = await mergedPdf.save();
            const blob = new Blob([new Uint8Array(mergedBytes)], { type: "application/pdf" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `Disposisi_${report.kode}.pdf`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(url);
            setPdfProgress(100);
            toast.success("PDF Lembar Penerusan ke Pimpinan berhasil diunduh.");
        } catch (err) {
            console.error(err);
            toast.error("Gagal membuat PDF untuk atasan.");
        } finally {
            setIsGeneratingPdf(false);
            setPdfProgress(0);
            setPdfStage("");
        }
    };

    const handleDownloadBAP = async () => {
        try {
            // Dynamic import untuk mencegah crash SSR
            const { default: jsPDF } = await import("jspdf");
            const { default: autoTable } = await import("jspdf-autotable");
            
            const doc = new jsPDF() as any;
            
            // Header Kop Surat
            doc.setFont("helvetica", "bold");
            doc.setFontSize(14);
            doc.text("INSPEKTORAT KABUPATEN TRENGGALEK", 105, 18, { align: "center" });
            doc.setFontSize(9);
            doc.setFont("helvetica", "normal");
            doc.text("Sistem Informasi Pengaduan Terpadu (SIPADU)", 105, 23, { align: "center" });
            
            doc.setLineWidth(0.5);
            doc.line(15, 27, 195, 27);
            
            // Judul
            doc.setFont("helvetica", "bold");
            doc.setFontSize(11);
            doc.text("BERITA ACARA TRANSKRIP KOMUNIKASI (CHAT BAP)", 105, 36, { align: "center" });
            doc.text(`KODE LAPORAN: ${report.kode}`, 105, 42, { align: "center" });
            
            // Info Laporan
            const opdNama = report.opd?.nama || "-";
            const detailLokasi = report.opd_spesifik ? ` (${report.opd_spesifik})` : "";
            const rowsInfo = [
                ["Instansi Terkait", opdNama + detailLokasi],
                ["Jenis Laporan", (report.jenis || "").toUpperCase()],
                ["Tanggal Lapor", new Date(report.created_at).toLocaleDateString("id-ID")],
                ["Judul Pengaduan", report.judul || "-"],
                ["Identitas Pelapor", report.is_anonim ? "ANONIM" : report.nama_pelapor || "-"],
                ["Nomor WhatsApp", report.no_hp_pelapor ? `+62 ${report.no_hp_pelapor}` : "-"]
            ];
            
            autoTable(doc, {
                startY: 47,
                body: rowsInfo,
                theme: "plain",
                columnStyles: {
                    0: { cellWidth: 40, fontStyle: "bold" },
                    1: { cellWidth: 140 }
                },
                styles: { fontSize: 8.5, cellPadding: 2 }
            });
            
            // Pembatas
            const startYChat = (doc as any).lastAutoTable.finalY + 8;
            doc.setFont("helvetica", "bold");
            doc.setFontSize(10);
            doc.text("TRANSKRIP PERCAKAPAN:", 15, startYChat);
            
            // Data Percakapan
            const chatRows = report.pesan?.map((msg: any) => {
                const pengirim = msg.user_id ? "Petugas Inspektorat" : "Pelapor";
                const tanggal = new Date(msg.created_at).toLocaleString("id-ID", { dateStyle: "short", timeStyle: "short" });
                const lampiran = msg.file_url ? `[Lampiran File: ${msg.file_name || 'Buka Link'}]` : "";
                const teksLengkap = msg.teks + (lampiran ? `\n${lampiran}` : "");
                
                return [tanggal, pengirim, teksLengkap];
            }) || [];
            
            if (chatRows.length === 0) {
                chatRows.push(["-", "-", "Belum ada riwayat komunikasi tertulis."]);
            }
            
            autoTable(doc, {
                startY: startYChat + 4,
                head: [["Waktu", "Pengirim", "Isi Pesan"]],
                body: chatRows,
                theme: "striped",
                headStyles: { fillColor: [71, 85, 105] },
                columnStyles: {
                    0: { cellWidth: 35 },
                    1: { cellWidth: 40, fontStyle: "bold" },
                    2: { cellWidth: 105 }
                },
                styles: { fontSize: 8, cellPadding: 3 }
            });
            
            // Kolom Tanda Tangan
            const finalY = (doc as any).lastAutoTable.finalY + 15;
            doc.setFont("helvetica", "normal");
            doc.setFontSize(9);
            
            // Sisi Kiri (Pelapor / Opsional)
            doc.text("Pelapor Pengaduan,", 35, finalY, { align: "center" });
            doc.text("(......................................)", 35, finalY + 22, { align: "center" });
            
            // Sisi Kanan (Verifikator)
            doc.text("Verifikator Inspektorat,", 160, finalY, { align: "center" });
            doc.text("(......................................)", 160, finalY + 22, { align: "center" });
            
            doc.save(`BAP_Chat_${report.kode}.pdf`);
            toast.success("BAP Chat PDF berhasil diunduh!");
        } catch (err) {
            console.error(err);
            toast.error("Gagal men-generate PDF BAP Chat.");
        }
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(true);
        const formData = new FormData();
        formData.append("file", file);

        try {
            const res = await fetch("/api/upload", {
                method: "POST",
                body: formData,
            });
            const data = await res.json();
            if (data.success) {
                setAttachedFile({ url: data.url, name: data.name });
                toast.success("File berhasil diunggah!");
            } else {
                toast.error(data.error || "Gagal mengunggah file.");
            }
        } catch (error) {
            toast.error("Gagal mengunggah file.");
        } finally {
            setUploading(false);
        }
    };

    const handleUpdateStatus = async () => {
        if (usedStatuses.has(status)) {
            toast.error("Status tersebut sudah dipilih sebelumnya. Pilih status lain yang belum digunakan.");
            return;
        }
        if (!statusNotes.trim()) {
            toast.error("Harap isi catatan perubahan status");
            return;
        }
        setIsUpdatingStatus(true);
        try {
            await updateReportStatus(report.id, status, statusNotes.trim());
            toast.success("Status laporan berhasil diperbarui");
            setStatusNotes("");
            router.refresh();
        } catch (error: any) {
            toast.error(error?.message || "Gagal memperbarui status");
        } finally {
            setIsUpdatingStatus(false);
        }
    };

    const handleSendMessage = async () => {
        if (!message && !attachedFile) return;
        setIsSendingMessage(true);
        try {
            await sendAdminMessage(report.id, message, attachedFile?.url, attachedFile?.name);
            toast.success("Pesan terkirim ke pelapor");
            setMessage("");
            setAttachedFile(null);
            router.refresh();
        } catch (error) {
            toast.error("Gagal mengirim pesan");
        } finally {
            setIsSendingMessage(false);
        }
    };

    const statusColors: any = {
        menunggu: "bg-yellow-100 text-yellow-700 border-yellow-200",
        verifikasi: "bg-blue-100 text-blue-700 border-blue-200",
        proses: "bg-purple-100 text-purple-700 border-purple-200",
        selesai: "bg-green-100 text-green-700 border-green-200",
        ditolak: "bg-red-100 text-red-700 border-red-200",
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column: Report Info */}
            <div className="lg:col-span-2 space-y-6">
                <Card>
                    <CardHeader className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 border-b">
                        <div className="space-y-1.5 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                                <Badge variant="outline" className="font-mono text-primary border-primary">{report.kode}</Badge>
                                <div className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${statusColors[report.status] || "bg-slate-100 text-slate-700 border-slate-200"}`}>
                                    {report.status}
                                </div>
                            </div>
                            <CardTitle className="text-xl sm:text-2xl leading-snug">{report.judul}</CardTitle>
                        </div>
                        <div className="sm:text-right text-xs text-slate-500 shrink-0 flex flex-col sm:items-end gap-2">
                            <div>
                                <p>Dibuat: {format(new Date(report.created_at), "dd MMM yyyy HH:mm", { locale: idLocale })}</p>
                                <p className="text-red-600 font-bold mt-1">SLA: {format(new Date(report.sla_deadline), "dd MMM yyyy", { locale: idLocale })}</p>
                            </div>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={handlePrintForAtasan}
                                disabled={isGeneratingPdf}
                                className="h-8 text-xs font-semibold gap-1.5 w-fit"
                            >
                                {isGeneratingPdf ? (
                                    <>
                                        <Loader2 className="h-3.5 w-3.5 animate-spin" /> Menyiapkan PDF...
                                    </>
                                ) : (
                                    <>
                                        <Printer className="h-3.5 w-3.5" /> Cetak untuk Atasan (PDF)
                                    </>
                                )}
                            </Button>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-5">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="p-3 bg-slate-50 rounded-lg border">
                                <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Instansi Terkait</p>
                                <div className="flex flex-col">
                                    <p className="text-sm font-semibold">{report.opd?.nama}</p>
                                    {report.opd_spesifik && (
                                        <p className="text-xs text-primary font-medium italic mt-1 bg-primary/5 px-2 py-0.5 rounded border border-primary/10 w-fit">
                                            Spesifik: {report.opd_spesifik}
                                        </p>
                                    )}
                                </div>
                            </div>
                            <div className="p-3 bg-slate-50 rounded-lg border">
                                <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Jenis Laporan</p>
                                <p className="text-sm font-semibold uppercase">{report.jenis}</p>
                            </div>
                        </div>

                        <div>
                            <p className="text-sm font-bold mb-2 flex items-center gap-2"><FileText className="h-4 w-4 text-primary" /> Uraian Laporan</p>
                            <div className="p-4 bg-white border rounded-lg text-sm leading-relaxed whitespace-pre-wrap text-slate-700">
                                {report.uraian}
                            </div>
                        </div>

                        {report.lampiran?.length > 0 && (
                            <div>
                                <p className="text-sm font-bold mb-2">Lampiran Bukti</p>
                                <div className="flex flex-wrap gap-2">
                                    {report.lampiran.map((file: any) => (
                                        <a
                                            key={file.id}
                                            href={file.url_storage}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="p-2 border rounded-md flex items-center gap-2 text-xs bg-slate-50 hover:bg-white hover:border-primary hover:text-primary transition-all cursor-pointer shadow-sm group"
                                        >
                                            {file.mime_type.startsWith("image") ? <ImageIcon className="h-4 w-4 text-blue-500" /> : <FileText className="h-4 w-4 text-red-500" />}
                                            <span className="truncate max-w-[150px] font-medium">{file.nama_file}</span>
                                            <div className="w-5 h-5 rounded bg-slate-100 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                                                <ChevronRight className="h-3 w-3" />
                                            </div>
                                        </a>
                                    ))}
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Messaging Section */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle className="text-lg flex items-center gap-2"><MessageSquare className="h-5 w-5 text-primary" /> Komunikasi dengan Pelapor</CardTitle>
                            <CardDescription>Pesan anda akan terlihat oleh pelapor di portal publik.</CardDescription>
                        </div>
                        {report.pesan?.length > 0 && (
                            <Button onClick={handleDownloadBAP} variant="outline" size="sm" className="text-xs font-semibold flex items-center gap-1 border-primary/20 text-primary hover:bg-primary/5">
                                📥 Cetak BAP Chat
                            </Button>
                        )}
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-4 max-h-[300px] overflow-y-auto p-2">
                            {report.pesan?.length > 0 ? (
                                report.pesan.map((msg: any) => (
                                    <div key={msg.id} className={`flex ${msg.user_id ? 'justify-end' : 'justify-start'}`}>
                                        <div className={`max-w-[70%] p-3 rounded-lg text-sm shadow-sm ${msg.user_id ? 'bg-primary text-white rounded-tr-none' : 'bg-slate-100 rounded-tl-none text-slate-800'}`}>
                                            <p className="text-[9px] font-black uppercase tracking-tighter opacity-60 mb-1">{msg.user_id ? 'Anda (Petugas)' : 'Pelapor'}</p>
                                            {msg.teks && <p className="leading-relaxed">{msg.teks}</p>}
                                            {msg.file_url && (
                                                <a
                                                    href={msg.file_url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className={`flex items-center gap-2 p-2 rounded-lg text-xs mt-2 border transition-all font-semibold ${
                                                        msg.user_id 
                                                            ? 'bg-white/10 border-white/20 hover:bg-white/20 text-white'
                                                            : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
                                                    }`}
                                                >
                                                    {msg.file_name?.toLowerCase().endsWith(".pdf") ? (
                                                        <FileText className="h-4 w-4 shrink-0" />
                                                    ) : (
                                                        <ImageIcon className="h-4 w-4 shrink-0" />
                                                    )}
                                                    <span className="truncate max-w-[120px]">{msg.file_name || "Buka Lampiran"}</span>
                                                    <ChevronRight className="h-3 w-3 ml-auto opacity-65" />
                                                </a>
                                            )}
                                            <p className="text-[9px] opacity-40 text-right mt-1 font-mono italic">{format(new Date(msg.created_at), "HH:mm")}</p>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-8 text-slate-400 italic text-sm">Belum ada obrolan.</div>
                            )}
                        </div>
                        <div className="flex gap-2 flex-col border-t pt-2 mt-2">
                            {attachedFile && (
                                <div className="flex items-center gap-2 p-2 bg-slate-100 rounded-lg border text-xs max-w-fit animate-in fade-in">
                                    <FileText className="h-4 w-4 text-primary animate-pulse" />
                                    <span className="font-semibold truncate max-w-[150px]">{attachedFile.name}</span>
                                    <button onClick={() => setAttachedFile(null)} className="text-red-500 hover:text-red-700">
                                        <X className="h-4 w-4" />
                                    </button>
                                </div>
                            )}
                            <div className="flex gap-2 items-center">
                                <input
                                    type="file"
                                    id="admin-chat-file"
                                    className="hidden"
                                    accept="image/*,application/pdf"
                                    onChange={handleFileUpload}
                                    disabled={uploading || isSendingMessage}
                                />
                                <Button
                                    variant="outline"
                                    size="icon"
                                    aria-label="Lampirkan file pada pesan"
                                    onClick={() => document.getElementById("admin-chat-file")?.click()}
                                    disabled={uploading || isSendingMessage}
                                    className="rounded-md border-slate-200 shrink-0"
                                >
                                    <Paperclip className={`h-4 w-4 ${uploading ? 'animate-spin' : ''}`} />
                                </Button>
                                <Input
                                    placeholder={uploading ? "Mengunggah..." : "Tulis pesan ke pelapor..."}
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                                    disabled={uploading}
                                />
                                <Button aria-label="Kirim pesan ke pelapor" className="shrink-0" onClick={handleSendMessage} disabled={isSendingMessage || uploading || (!message && !attachedFile)}>
                                    <Send className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Right Column: Sidebar Actions */}
            <div className="space-y-6">
                {currentUserRole === "pimpinan" && (
                    <Card className="border-indigo-100 bg-indigo-50/10">
                        <CardHeader className="bg-indigo-50/70 border-b border-indigo-100">
                            <CardTitle className="text-sm font-bold flex items-center gap-2 text-indigo-900">
                                Penugasan Petugas / Staf
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <Label className="text-xs text-indigo-950 font-semibold">Tugaskan Laporan Kepada:</Label>
                            <Select value={assignedStafId} onValueChange={handleAssignPetugas} disabled={isAssigning}>
                                <SelectTrigger className="w-full bg-white border-indigo-200">
                                    <SelectValue placeholder="Pilih Petugas Staf" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="none">Belum Ditugaskan / Hapus Penugasan</SelectItem>
                                    {stafList.map((staf) => (
                                        <SelectItem key={staf.id} value={staf.id}>
                                            {staf.nama} ({staf.role.toUpperCase()}{staf.opd ? ` - ${staf.opd.nama}` : ""})
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <p className="text-[10px] text-indigo-700/70 italic leading-snug">
                                *Petugas yang ditugaskan akan melihat laporan ini di dashboard mereka untuk segera ditindaklanjuti.
                            </p>
                        </CardContent>
                    </Card>
                )}

                <Card className="border-primary/20">
                    <CardHeader className="bg-primary/5 border-b border-primary/10">
                        <CardTitle className="text-base font-bold">Update Status</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label>Ubah Status Ke:</Label>
                            <Select value={status} onValueChange={handleStatusChange}>
                                <SelectTrigger className="w-full">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {STATUS_OPTIONS.map((opt) => {
                                        const isCurrent = opt.value === report.status;
                                        const isUsed = usedStatuses.has(opt.value);
                                        return (
                                            <SelectItem key={opt.value} value={opt.value} disabled={isUsed}>
                                                {opt.label}
                                                {isCurrent ? " (Saat ini)" : isUsed ? " (Sudah dilalui)" : ""}
                                            </SelectItem>
                                        );
                                    })}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <div className="flex items-center justify-between gap-2">
                                <Label>Catatan Tindak Lanjut:</Label>
                                {(STATUS_NOTE_TEMPLATES[status]?.length || 0) > 0 && (
                                    <button
                                        type="button"
                                        onClick={() => setStatusNotes(STATUS_NOTE_TEMPLATES[status][0])}
                                        className="text-[11px] font-semibold text-primary hover:underline cursor-pointer"
                                    >
                                        Isi template
                                    </button>
                                )}
                            </div>
                            <Textarea
                                placeholder="Catatan ini dikirim ke pelapor melalui WhatsApp dan tampil di halaman pelacakan..."
                                rows={4}
                                value={statusNotes}
                                onChange={(e) => setStatusNotes(e.target.value)}
                            />
                            {(STATUS_NOTE_TEMPLATES[status]?.length || 0) > 1 && (
                                <div className="flex flex-wrap gap-1.5 pt-1">
                                    {STATUS_NOTE_TEMPLATES[status].map((tpl, idx) => (
                                        <button
                                            key={idx}
                                            type="button"
                                            onClick={() => setStatusNotes(tpl)}
                                            className={`px-2 py-1 rounded border text-[10px] font-semibold transition-colors cursor-pointer ${
                                                statusNotes.trim() === tpl
                                                    ? "bg-primary/10 border-primary/30 text-primary"
                                                    : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                                            }`}
                                        >
                                            Template {idx + 1}
                                        </button>
                                    ))}
                                </div>
                            )}
                            <p className="text-[10px] text-slate-500 leading-snug">
                                Catatan ini ikut dikirim ke WhatsApp pelapor. Pastikan tidak mencantumkan data rahasia internal.
                            </p>
                        </div>
                        <Button
                            className="w-full"
                            onClick={handleUpdateStatus}
                            disabled={isUpdatingStatus || usedStatuses.has(status)}
                        >
                            {isUpdatingStatus
                                ? "Memperbarui..."
                                : usedStatuses.has(status)
                                    ? "Semua Status Sudah Digunakan"
                                    : "Update Status"}
                        </Button>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="border-b">
                        <CardTitle className="text-base font-bold">Identitas Pelapor</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        <div className="flex justify-between items-center text-sm border-b pb-2">
                            <span className="text-slate-500">Nama:</span>
                            <span className="font-bold">
                                {report.is_anonim ? (
                                    <div className="flex flex-col items-end">
                                        <Badge variant="secondary">ANONIM</Badge>
                                        <span className="text-[10px] text-slate-400 mt-1 italic">({report.nama_pelapor})</span>
                                    </div>
                                ) : report.nama_pelapor}
                            </span>
                        </div>
                        <div className="flex justify-between items-center text-sm border-b pb-2">
                            <span className="text-slate-500">WhatsApp:</span>
                            <div className="flex flex-col items-end">
                                <span className="font-mono text-xs">{report.no_hp_pelapor}</span>
                                <a
                                    href={`https://wa.me/${(() => {
                                        const digits = String(report.no_hp_pelapor || "").replace(/\D/g, "");
                                        if (digits.startsWith("62")) return digits;
                                        if (digits.startsWith("0")) return `62${digits.slice(1)}`;
                                        return `62${digits}`;
                                    })()}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-[10px] text-green-600 hover:underline font-bold mt-1 flex items-center gap-1"
                                >
                                    Chat WhatsApp
                                </a>
                            </div>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-slate-500">Metode:</span>
                            <Badge variant="outline" className="text-[10px]">{report.is_anonim ? "Kerahasiaan Tinggi" : "Terverifikasi"}</Badge>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="border-b">
                        <CardTitle className="text-base font-bold">Riwayat Status</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {report.riwayat?.map((item: any) => (
                                <div key={item.id} className="relative pl-6 pb-4 border-l last:pb-0">
                                    <div className="absolute left-[-5px] top-1 w-2 h-2 rounded-full bg-slate-300" />
                                    <p className="text-[10px] text-slate-500 uppercase font-bold">{format(new Date(item.created_at), "dd MMM HH:mm")}</p>
                                    <p className="text-xs font-bold">{item.status_lama} → {item.status_baru}</p>
                                    {item.catatan && <p className="text-xs text-slate-600 italic mt-1 bg-slate-50 p-2 rounded">&quot;{item.catatan}&quot;</p>}
                                    <p className="text-[9px] text-slate-400 mt-1 flex items-center gap-1"><User className="h-2 w-2" /> {item.user?.nama}</p>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {currentUserRole === "pimpinan" && (
                    <Card className="border-red-200 bg-red-50/10">
                        <CardHeader className="bg-red-50/70 border-b border-red-100">
                            <CardTitle className="text-sm font-bold flex items-center gap-2 text-red-700">
                                <Trash2 className="h-4 w-4 text-red-600" />
                                Hapus Laporan (Permanen)
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <p className="text-xs text-slate-600 leading-relaxed">
                                Fitur Khusus Pimpinan: Hapus laporan dummy/pengetesan atau spam secara permanen beserta seluruh percakapan & berkas lampiran.
                            </p>
                            <Button
                                variant="destructive"
                                className="w-full text-xs font-bold gap-2 bg-red-600 hover:bg-red-700"
                                onClick={() => {
                                    setConfirmKodeInput("");
                                    setDeleteReason("");
                                    setIsDeleteModalOpen(true);
                                }}
                            >
                                <Trash2 className="h-4 w-4" /> Hapus Laporan Ini
                            </Button>
                        </CardContent>
                    </Card>
                )}
            </div>

            {/* Dialog Progres Pembuatan PDF */}
            <Dialog open={isGeneratingPdf} onOpenChange={() => {}}>
                <DialogContent className="sm:max-w-md w-[calc(100vw-2rem)] overflow-hidden" showCloseButton={false}>
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-slate-900">
                            <Loader2 className="h-5 w-5 animate-spin text-primary shrink-0" />
                            Menyiapkan PDF Disposisi
                        </DialogTitle>
                        <DialogDescription>
                            Mohon tunggu, sistem sedang menyusun dokumen dan menggabungkan seluruh lampiran.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-3 py-2 min-w-0 w-full">
                        <Progress value={pdfProgress} className="h-2.5 w-full" />
                        <div className="flex items-center justify-between gap-3 text-xs min-w-0 w-full">
                            <span className="text-slate-600 truncate min-w-0 flex-1" title={pdfStage}>
                                {pdfStage || "Memproses..."}
                            </span>
                            <span className="font-mono font-bold text-slate-900 shrink-0">{pdfProgress}%</span>
                        </div>
                        <p className="text-[11px] text-slate-500">
                            Jangan menutup halaman atau mengklik tombol unduh berulang kali selama proses berlangsung.
                        </p>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Dialog Konfirmasi Hapus Laporan */}
            <Dialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-red-600">
                            <Trash2 className="h-5 w-5" />
                            Konfirmasi Hapus Laporan
                        </DialogTitle>
                        <DialogDescription>
                            Tindakan ini bersifat <strong>permanen dan tidak dapat dibatalkan</strong>. Seluruh berkas lampiran, pesan obrolan, dan riwayat laporan ini akan dihapus dari sistem database.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-2">
                        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800 font-medium">
                            Ketik kode laporan <span className="font-mono font-bold text-red-900 bg-red-100 px-1.5 py-0.5 rounded">{report.kode}</span> di bawah ini untuk mengonfirmasi penghapusan.
                        </div>

                        <div className="space-y-1.5">
                            <Label className="text-xs font-bold">Kode Konfirmasi:</Label>
                            <Input
                                placeholder={report.kode}
                                value={confirmKodeInput}
                                onChange={(e) => setConfirmKodeInput(e.target.value)}
                                className="font-mono text-sm uppercase"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label className="text-xs font-bold">Alasan Penghapusan (Wajib):</Label>
                            <Textarea
                                placeholder="Contoh: Pembersihan data dummy saat pengetesan / Laporan Spam"
                                rows={3}
                                value={deleteReason}
                                onChange={(e) => setDeleteReason(e.target.value)}
                                className="text-xs"
                            />
                        </div>
                    </div>

                    <DialogFooter className="gap-2">
                        <DialogClose asChild>
                            <Button variant="outline" size="sm" disabled={isDeleting}>Batal</Button>
                        </DialogClose>
                        <Button
                            variant="destructive"
                            size="sm"
                            onClick={handleDeleteReport}
                            disabled={isDeleting || confirmKodeInput.trim() !== report.kode || deleteReason.trim().length < 3}
                            className="gap-2 bg-red-600 hover:bg-red-700"
                        >
                            {isDeleting ? "Menghapus..." : "Ya, Hapus Permanen"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}

