"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Shield, Clock, CheckCircle2, AlertCircle, MessageSquare, User, FileText, Send, Image as ImageIcon, ChevronRight } from "lucide-react";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { updateReportStatus, sendAdminMessage } from "@/lib/actions/admin-detail";
import { toast } from "sonner";

export default function AdminReportDetail({ report, currentUserId }: { report: any, currentUserId: string }) {
    const [status, setStatus] = useState(report.status);
    const [statusNotes, setStatusNotes] = useState("");
    const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
    const [message, setMessage] = useState("");
    const [isSendingMessage, setIsSendingMessage] = useState(false);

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
        if (!message) return;
        setIsSendingMessage(true);
        try {
            await sendAdminMessage(report.id, message);
            toast.success("Pesan terkirim ke pelapor");
            setMessage("");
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
                    <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2"><MessageSquare className="h-5 w-5 text-primary" /> Komunikasi dengan Pelapor</CardTitle>
                        <CardDescription>Pesan anda akan terlihat oleh pelapor di portal publik.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-4 max-h-[300px] overflow-y-auto p-2">
                            {report.pesan?.length > 0 ? (
                                report.pesan.map((msg: any) => (
                                    <div key={msg.id} className={`flex ${msg.user_id === currentUserId ? 'justify-end' : 'justify-start'}`}>
                                        <div className={`max-w-[80%] p-3 rounded-lg text-sm ${msg.user_id === currentUserId ? 'bg-primary text-white rounded-tr-none' : 'bg-slate-100 rounded-tl-none'}`}>
                                            <p className="text-[10px] opacity-70 mb-1">{msg.user_id === currentUserId ? 'Anda' : 'Pelapor'}</p>
                                            <p>{msg.teks}</p>
                                            <p className="text-[9px] opacity-50 mt-1 mt-auto">{format(new Date(msg.created_at), "HH:mm")}</p>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-8 text-slate-400 italic text-sm">Belum ada obrolan.</div>
                            )}
                        </div>
                        <div className="flex gap-2">
                            <Input
                                placeholder="Tulis pesan ke pelapor..."
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                            />
                            <Button onClick={handleSendMessage} disabled={isSendingMessage || !message}>
                                <Send className="h-4 w-4" />
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Right Column: Sidebar Actions */}
            <div className="space-y-6">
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
                                    href={`https://wa.me/62${report.no_hp_pelapor}`}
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
            </div>
        </div>
    );
}
