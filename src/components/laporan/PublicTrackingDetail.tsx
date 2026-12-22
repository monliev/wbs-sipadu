"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Shield, Clock, CheckCircle2, AlertCircle, MessageSquare, Send, ArrowLeft, Star, BellRing, FileText, Image as ImageIcon, ChevronRight, Paperclip, X } from "lucide-react";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { sendPublicMessage, nudgeReport, submitReportRating } from "@/lib/actions/public-tracking";
import Link from "next/link";
import { toast } from "sonner";

export default function PublicTrackingDetail({ report, token }: { report: any; token: string }) {
    const router = useRouter();
    const withToken = (url: string) => {
        if (!url || !url.startsWith("/api/uploads/")) return url;
        const sep = url.includes("?") ? "&" : "?";
        return `${url}${sep}kode=${encodeURIComponent(report.kode)}&token=${encodeURIComponent(token)}`;
    };
    const [message, setMessage] = useState("");
    const [isSending, setIsSending] = useState(false);
    const [isNudging, setIsNudging] = useState(false);
    const [attachedFile, setAttachedFile] = useState<{ url: string; name: string } | null>(null);
    const [uploading, setUploading] = useState(false);

    // Rating State
    const [rating, setRating] = useState(0);
    const [review, setReview] = useState("");
    const [isSubmittingRating, setIsSubmittingRating] = useState(false);
    const [hasRated, setHasRated] = useState(!!report.rating);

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

    const handleSendMessage = async () => {
        if (!message && !attachedFile) return;
        setIsSending(true);
        try {
            await sendPublicMessage(report.id, token, message, attachedFile?.url, attachedFile?.name);
            toast.success("Pesan terkirim ke petugas");
            setMessage("");
            setAttachedFile(null);
            router.refresh();
        } catch (error: any) {
            toast.error(error?.message || "Gagal mengirim pesan");
        } finally {
            setIsSending(false);
        }
    };

    const handleNudge = async () => {
        setIsNudging(true);
        try {
            await nudgeReport(report.id, token);
            toast.success("Permintaan update telah terkirim ke petugas.");
        } catch (error: any) {
            toast.error(error.message || "Gagal mengirim permintaan update");
        } finally {
            setIsNudging(false);
        }
    };

    const handleSubmitRating = async () => {
        if (rating === 0) {
            toast.error("Silakan pilih rating bintang");
            return;
        }
        setIsSubmittingRating(true);
        try {
            await submitReportRating(report.id, token, rating, review);
            toast.success("Terima kasih atas penilaian Anda!");
            setHasRated(true);
        } catch (error) {
            toast.error("Gagal mengirim penilaian");
        } finally {
            setIsSubmittingRating(false);
        }
    };

    const steps = [
        { key: "menunggu", label: "Menunggu", icon: Clock },
        { key: "verifikasi", label: "Verifikasi", icon: Shield },
        { key: "klarifikasi", label: "Klarifikasi", icon: MessageSquare },
        { key: "proses", label: "Proses", icon: AlertCircle },
        { key: "selesai", label: "Selesai", icon: CheckCircle2 },
    ];

    const currentStepIndex = steps.findIndex(s => s.key === report.status);
    const isFinished = report.status === 'selesai';

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Link href="/laporan/cek" className="inline-flex items-center text-primary hover:underline gap-1 text-sm font-medium">
                <ArrowLeft className="h-4 w-4" /> Cari Laporan Lain
            </Link>

            <section>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                    <div>
                        <Badge variant="outline" className="text-primary border-primary mb-2 font-mono">{report.kode}</Badge>
                        <h1 className="text-3xl font-bold tracking-tight text-slate-900">{report.judul}</h1>
                    </div>
                    <div className="flex items-center gap-3">
                        {!isFinished && (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleNudge}
                                disabled={isNudging}
                                className="border-amber-200 text-amber-700 bg-amber-50 hover:bg-amber-100 hover:text-amber-800 transition-all font-bold group"
                            >
                                <BellRing className="h-4 w-4 mr-2 group-hover:animate-bounce" /> Minta Update
                            </Button>
                        )}
                        <Badge className={`capitalize py-1.5 px-4 text-xs font-bold shadow-sm ${isFinished ? 'bg-green-600' : 'bg-primary'
                            }`}>
                            {report.status}
                        </Badge>
                    </div>
                </div>

                {/* Visual Progress */}
                <div className="bg-white p-8 rounded-2xl border shadow-sm mb-8 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                        {isFinished ? <CheckCircle2 className="h-32 w-32" /> : <Clock className="h-32 w-32" />}
                    </div>
                    <div className="relative flex justify-between">
                        <div className="absolute top-5 left-0 w-full h-0.5 bg-slate-100 -z-0" />
                        <div
                            className="absolute top-5 left-0 h-0.5 bg-primary transition-all duration-1000 -z-0"
                            style={{ width: `${(currentStepIndex / (steps.length - 1)) * 100}%` }}
                        />

                        {steps.map((step, idx) => {
                            const Icon = step.icon;
                            const isCompleted = idx <= currentStepIndex;
                            const isActive = idx === currentStepIndex;

                            return (
                                <div key={step.key} className="relative z-10 flex flex-col items-center gap-2">
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-500 scale-100 hover:scale-110 ${isCompleted ? 'bg-primary border-primary text-white' : 'bg-white border-slate-200 text-slate-400'
                                        } ${isActive ? 'ring-4 ring-primary/20 scale-110' : ''}`}>
                                        <Icon className="h-5 w-5" />
                                    </div>
                                    <span className={`text-[10px] font-bold uppercase tracking-tighter ${isCompleted ? 'text-primary' : 'text-slate-400'}`}>
                                        {step.label}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-2 space-y-6">
                    {/* Feedback Form for Finished Reports */}
                    {isFinished && !hasRated && (
                        <Card className="border-green-200 bg-green-50/30 overflow-hidden shadow-md">
                            <CardHeader className="bg-green-50 border-b border-green-100">
                                <CardTitle className="text-green-800 flex items-center gap-2">
                                    <Star className="h-5 w-5 fill-green-600 text-green-600" /> Berikan Penilaian
                                </CardTitle>
                                <CardDescription className="text-green-700/70">Laporan Anda telah selesai. Mohon berikan feedback untuk pelayanan kami.</CardDescription>
                            </CardHeader>
                            <CardContent className="pt-6 space-y-6">
                                <div className="flex flex-col items-center gap-4">
                                    <p className="text-sm font-bold text-green-900">Seberapa puas Anda dengan penyelesaian ini?</p>
                                    <div className="flex gap-2">
                                        {[1, 2, 3, 4, 5].map((s) => (
                                            <button
                                                key={s}
                                                onClick={() => setRating(s)}
                                                className={`p-1 transition-transform hover:scale-125 ${rating >= s ? 'text-yellow-500' : 'text-slate-300'}`}
                                            >
                                                <Star className={`h-8 w-8 ${rating >= s ? 'fill-current' : ''}`} />
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-slate-700 font-bold">Ulasan Singkat (Opsional):</Label>
                                    <Textarea
                                        placeholder="Bagikan pengalaman Anda..."
                                        className="bg-white border-green-100"
                                        value={review}
                                        onChange={(e) => setReview(e.target.value)}
                                    />
                                </div>
                                <Button
                                    className="w-full bg-green-600 hover:bg-green-700 text-white font-bold"
                                    onClick={handleSubmitRating}
                                    disabled={isSubmittingRating}
                                >
                                    {isSubmittingRating ? "Mengirim..." : "Kirim Penilaian"}
                                </Button>
                            </CardContent>
                        </Card>
                    )}

                    {isFinished && hasRated && (
                        <Card className="border-green-200 bg-green-50/20">
                            <CardContent className="p-4 flex items-center gap-4">
                                <div className="bg-green-100 p-2 rounded-full">
                                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-green-800">Terima kasih atas penilaian Anda!</p>
                                    <div className="flex gap-0.5 mt-0.5">
                                        {[1, 2, 3, 4, 5].map((s) => (
                                            <Star key={s} className={`h-3 w-3 ${(report.rating || rating) >= s ? 'fill-yellow-500 text-yellow-500' : 'text-slate-300'}`} />
                                        ))}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    <Card className="shadow-sm border-slate-100 hover:shadow-md transition-shadow">
                        <CardHeader className="border-b pb-4">
                            <CardTitle className="text-lg flex items-center gap-2">
                                <FileText className="h-5 w-5 text-primary" /> Konten Laporan
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6 pt-6">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1 bg-slate-50 p-3 rounded-lg border border-slate-100">
                                    <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest leading-none mb-1">Instansi</p>
                                    <p className="font-bold text-slate-800 text-sm">{report.opd?.nama}</p>
                                </div>
                                <div className="space-y-1 bg-slate-50 p-3 rounded-lg border border-slate-100">
                                    <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest leading-none mb-1">Jenis</p>
                                    <p className="font-bold text-slate-800 text-sm uppercase">{report.jenis}</p>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest leading-none mb-1">Uraian Kejadian</p>
                                <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap p-4 bg-white border rounded-xl italic border-dashed border-slate-200">
                                    &quot;{report.uraian}&quot;
                                </div>
                            </div>

                            {report.lampiran?.length > 0 && (
                                <div className="pt-4 border-t border-slate-100">
                                    <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest leading-none mb-3">Lampiran Bukti</p>
                                    <div className="flex flex-wrap gap-3">
                                        {report.lampiran.map((file: any) => (
                                            <a
                                                key={file.id}
                                                href={withToken(file.url_storage)}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex items-center gap-3 p-2.5 bg-slate-50 border rounded-xl hover:bg-white hover:border-primary hover:text-primary transition-all shadow-sm group min-w-[200px]"
                                            >
                                                <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center border shadow-sm group-hover:bg-primary/5 transition-colors">
                                                    {file.mime_type?.startsWith("image") ? <ImageIcon className="h-4 w-4 text-blue-500" /> : <FileText className="h-4 w-4 text-red-500" />}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-[11px] font-bold truncate">{file.nama_file}</p>
                                                    <p className="text-[9px] text-slate-400 uppercase font-black">{(file.ukuran_bytes / 1024).toFixed(1)} KB</p>
                                                </div>
                                                <ChevronRight className="h-3 w-3 text-slate-300 group-hover:text-primary transition-colors" />
                                            </a>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card className="border-primary/10 shadow-lg group overflow-hidden">
                        <CardHeader className="bg-primary/5 transition-colors group-hover:bg-primary/10">
                            <CardTitle className="text-lg flex items-center gap-2">
                                <MessageSquare className="h-5 w-5 text-primary" /> Pesan Petugas
                            </CardTitle>
                            <CardDescription>Komunikasi langsung dengan Inspektorat terkait laporan ini.</CardDescription>
                        </CardHeader>
                        <CardContent className="pt-6 space-y-4">
                            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                                 {report.pesan?.length > 0 ? (
                                     report.pesan.map((msg: any) => (
                                         <div key={msg.id} className={`flex ${msg.user_id ? 'justify-start' : 'justify-end'} animate-in slide-in-from-bottom-2 duration-300`}>
                                             <div className={`max-w-[85%] p-3.5 rounded-2xl text-sm shadow-sm ${msg.user_id ? 'bg-slate-100 rounded-tl-none text-slate-800' : 'bg-primary text-white rounded-tr-none'}`}>
                                                 <p className="text-[10px] font-black uppercase tracking-tighter opacity-60 mb-1">{msg.user_id ? 'Petugas Inspektorat' : 'Anda (Pelapor)'}</p>
                                                 {msg.teks && <p className="leading-relaxed font-medium">{msg.teks}</p>}
                                                 {msg.file_url && (
                                                     <a
                                                         href={withToken(msg.file_url)}
                                                         target="_blank"
                                                         rel="noopener noreferrer"
                                                         className={`flex items-center gap-2 p-2 rounded-lg text-xs mt-2 border transition-all font-semibold ${
                                                             msg.user_id 
                                                                 ? 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700' 
                                                                 : 'bg-white/10 border-white/20 hover:bg-white/20 text-white'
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
                                     <div className="text-center py-12 text-slate-300 flex flex-col items-center gap-2">
                                         <MessageSquare className="h-8 w-8 opacity-20" />
                                         <p className="italic text-sm">Belum ada percakapan dengan petugas.</p>
                                     </div>
                                 )}
                             </div>
                             <div className="flex gap-2 pt-2 border-t mt-4 flex-col">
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
                                        id="chat-file"
                                        className="hidden"
                                        accept="image/*,application/pdf"
                                        onChange={handleFileUpload}
                                        disabled={uploading || isSending}
                                    />
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        aria-label="Lampirkan file pada pesan"
                                        onClick={() => document.getElementById("chat-file")?.click()}
                                        disabled={uploading || isSending}
                                        className="rounded-xl border-slate-200"
                                    >
                                        <Paperclip className={`h-4 w-4 ${uploading ? 'animate-spin' : ''}`} />
                                    </Button>
                                    <Input
                                        placeholder={uploading ? "Mengunggah file..." : "Ketik pesan balasan..."}
                                        className="bg-slate-50 border-slate-200 focus:bg-white transition-all rounded-xl"
                                        value={message}
                                        onChange={(e) => setMessage(e.target.value)}
                                        onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                                        disabled={uploading}
                                    />
                                    <Button
                                        aria-label="Kirim pesan"
                                        onClick={handleSendMessage}
                                        className="rounded-xl shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all"
                                        disabled={isSending || uploading || (!message && !attachedFile)}
                                    >
                                        <Send className="h-4 w-4" />
                                    </Button>
                                </div>
                             </div>
                        </CardContent>
                    </Card>
                </div>

                <div className="space-y-6">
                    <Card className="border-none shadow-sm bg-slate-900 text-white overflow-hidden">
                        <CardHeader className="bg-slate-800 border-b border-slate-700/50">
                            <CardTitle className="text-sm font-bold flex items-center gap-2">
                                <Clock className="h-4 w-4 text-primary" /> Jejak Waktu
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4 pt-6 text-xs">
                            <div className="flex justify-between items-center py-1 border-b border-white/5">
                                <span className="text-slate-400 font-medium">Tanggal Lapor</span>
                                <span className="font-bold">{format(new Date(report.created_at), "dd MMMM yyyy", { locale: idLocale })}</span>
                            </div>
                            <div className="flex justify-between items-center py-1 border-b border-white/5">
                                <span className="text-slate-400 font-medium">Batas Verifikasi</span>
                                <Badge className="bg-red-500/10 text-red-500 border-red-500/20 text-[10px] font-bold">
                                    {format(new Date(report.sla_deadline), "dd MMM yyyy")}
                                </Badge>
                            </div>
                            <div className="p-3 bg-white/5 rounded-lg border border-white/10 mt-4">
                                <p className="text-[10px] text-slate-400 leading-relaxed italic">
                                    *Target 7 hari kerja untuk penyelesaian verifikasi awal.
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
