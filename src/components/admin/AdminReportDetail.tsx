"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Shield, Clock, CheckCircle2, AlertCircle, MessageSquare, User, FileText, Send, Image as ImageIcon, ChevronRight, Paperclip, X, Trash2 } from "lucide-react";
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


export default function AdminReportDetail({ report, currentUserId, currentUserRole }: { report: any, currentUserId: string, currentUserRole: string }) {
    const [status, setStatus] = useState(report.status);
    const [statusNotes, setStatusNotes] = useState("");
    const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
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
        } catch (error) {
            toast.error("Gagal menugaskan petugas.");
        } finally {
            setIsAssigning(false);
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
        if (!statusNotes) {
            toast.error("Harap isi catatan perubahan status");
            return;
        }
        setIsUpdatingStatus(true);
        try {
            await updateReportStatus(report.id, status, statusNotes);
            toast.success("Status laporan berhasil diperbarui");
            setStatusNotes("");
        } catch (error) {
            toast.error("Gagal memperbarui status");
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
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column: Report Info */}
            <div className="lg:col-span-2 space-y-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <Badge variant="outline" className="font-mono text-primary border-primary">{report.kode}</Badge>
                                <div className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${statusColors[report.status]}`}>
                                    {report.status}
                                </div>
                            </div>
                            <CardTitle className="text-2xl">{report.judul}</CardTitle>
                        </div>
                        <div className="text-right text-xs text-slate-500">
                            <p>Dibuat: {format(new Date(report.created_at), "dd MMM yyyy HH:mm", { locale: idLocale })}</p>
                            <p className="text-red-500 font-bold mt-1">SLA: {format(new Date(report.sla_deadline), "dd MMM yyyy", { locale: idLocale })}</p>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="grid grid-cols-2 gap-4">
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
                                    onClick={() => document.getElementById("admin-chat-file")?.click()}
                                    disabled={uploading || isSendingMessage}
                                    className="rounded-md border-slate-200"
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
                                <Button onClick={handleSendMessage} disabled={isSendingMessage || uploading || (!message && !attachedFile)}>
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
                    <Card className="border-indigo-100 bg-indigo-50/20">
                        <CardHeader className="bg-indigo-50/50">
                            <CardTitle className="text-sm font-bold flex items-center gap-2 text-indigo-900">
                                Penugasan Petugas / Staf
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-4 space-y-3">
                            <Label className="text-xs text-indigo-950 font-semibold">Tugaskan Laporan Kepada:</Label>
                            <Select value={assignedStafId} onValueChange={handleAssignPetugas} disabled={isAssigning}>
                                <SelectTrigger className="bg-white border-indigo-200">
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
                    <CardHeader className="bg-primary/5">
                        <CardTitle className="text-lg">Update Status</CardTitle>
                    </CardHeader>
                    <CardContent className="pt-6 space-y-4">
                        <div className="space-y-2">
                            <Label>Ubah Status Ke:</Label>
                            <Select value={status} onValueChange={setStatus}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="menunggu">Menunggu</SelectItem>
                                    <SelectItem value="verifikasi">Verifikasi</SelectItem>
                                    <SelectItem value="klarifikasi">Klarifikasi</SelectItem>
                                    <SelectItem value="proses">Diproses</SelectItem>
                                    <SelectItem value="selesai">Selesai</SelectItem>
                                    <SelectItem value="ditolak">Ditolak</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Catatan Tindak Lanjut:</Label>
                            <Textarea
                                placeholder="Tulis alasan perubahan status atau catatan internal..."
                                rows={4}
                                value={statusNotes}
                                onChange={(e) => setStatusNotes(e.target.value)}
                            />
                        </div>
                        <Button className="w-full" onClick={handleUpdateStatus} disabled={isUpdatingStatus}>
                            {isUpdatingStatus ? "Memperbarui..." : "Update Status"}
                        </Button>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg">Identitas Pelapor</CardTitle>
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
                    <CardHeader>
                        <CardTitle className="text-lg">Riwayat Status</CardTitle>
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
                    <Card className="border-red-200 bg-red-50/20">
                        <CardHeader className="bg-red-50/50 pb-3">
                            <CardTitle className="text-sm font-bold flex items-center gap-2 text-red-700">
                                <Trash2 className="h-4 w-4 text-red-600" />
                                Hapus Laporan (Permanen)
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-4 space-y-3">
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

