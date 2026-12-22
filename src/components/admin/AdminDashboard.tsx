"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getAdminStats, getAllLaporan } from "@/lib/actions/admin";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarChart3, FileText, CheckCircle2, Clock, AlertCircle, ArrowRight, User, TrendingUp } from "lucide-react";
import { format } from "date-fns";
import { id } from "date-fns/locale";

export default function AdminDashboard() {
    const router = useRouter();
    const [stats, setStats] = useState<any>({
        total: 0,
        menunggu: 0,
        proses: 0,
        selesai: 0,
        ditolak: 0,
        overdue: 0,
    });
    const [laporan, setLaporan] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        Promise.all([
            getAdminStats(),
            getAllLaporan()
        ]).then(([statsData, laporanData]) => {
            setStats(statsData);
            setLaporan(laporanData);
            setIsLoading(false);
        }).catch(err => {
            console.error("Dashboard data fetch error:", err);
            setIsLoading(false);
        });
    }, []);

    if (isLoading) return (
        <div className="p-20 text-center flex flex-col items-center gap-4">
            <Clock className="h-8 w-8 animate-pulse text-slate-300" />
            <p className="text-slate-500 font-medium">Menyiapkan Dashboard...</p>
        </div>
    );

    const statCards = [
        { title: "Total Laporan", value: stats.total, icon: FileText, color: "text-blue-600", bg: "bg-blue-50", border: "border-blue-100", label: "Seluruh Data" },
        { title: "Menunggu", value: stats.menunggu, icon: Clock, color: "text-amber-600", bg: "bg-amber-50", border: "border-amber-100", label: "Butuh Respon" },
        { title: "Diproses", value: stats.proses, icon: TrendingUp, color: "text-purple-600", bg: "bg-purple-50", border: "border-purple-100", label: "Sedang Ditangani" },
        { title: "Selesai", value: stats.selesai, icon: CheckCircle2, color: "text-green-600", bg: "bg-green-50", border: "border-green-100", label: "Tuntas" },
        { title: "Melewati SLA", value: stats.overdue ?? 0, icon: AlertCircle, color: "text-rose-600", bg: "bg-rose-50", border: "border-rose-100", label: "Prioritas Tinggi" },
        { title: "Ditolak", value: stats.ditolak ?? 0, icon: BarChart3, color: "text-slate-600", bg: "bg-slate-100", border: "border-slate-200", label: "Tidak Memenuhi Syarat" },
    ];

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {statCards.map((item) => (
                    <Card key={item.title} className={`border-none shadow-sm hover:shadow-md transition-all group overflow-hidden relative`}>
                        <div className={`absolute top-0 left-0 w-1 h-full ${item.color.replace('text', 'bg')}`} />
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{item.label}</p>
                                    <h3 className="text-sm font-bold text-slate-600">{item.title}</h3>
                                    <div className="text-3xl font-black text-slate-900 mt-1 tracking-tight">{item.value}</div>
                                </div>
                                <div className={`${item.bg} p-3 rounded-2xl group-hover:scale-110 transition-transform`}>
                                    <item.icon className={`h-6 w-6 ${item.color}`} />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <Card className="border-none shadow-sm overflow-hidden bg-white">
                <CardHeader className="flex flex-row items-center justify-between border-b pb-4 px-6 bg-white">
                    <div>
                        <CardTitle className="text-lg font-bold flex items-center gap-2">
                            <FileText className="h-5 w-5 text-primary" /> Laporan Terbaru
                        </CardTitle>
                        <p className="text-[10px] text-slate-400 mt-1 uppercase tracking-widest font-bold">5 Aktivitas Terakhir</p>
                    </div>
                    <Button
                        variant="outline"
                        size="sm"
                        className="h-9 px-4 font-bold text-xs uppercase tracking-tighter border-slate-200 hover:bg-primary hover:text-white hover:border-primary transition-all shadow-none"
                        onClick={() => router.push("/admin/laporan")}
                    >
                        Lihat Semua <ArrowRight className="ml-2 h-3.5 w-3.5" />
                    </Button>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="text-[10px] text-slate-400 uppercase bg-slate-50/50 border-b">
                                <tr>
                                    <th className="px-6 py-4 font-bold">Kode</th>
                                    <th className="px-6 py-4 font-bold">Ringkasan Laporan</th>
                                    <th className="px-6 py-4 font-bold">Pelapor</th>
                                    <th className="px-6 py-4 font-bold text-center">Status</th>
                                    <th className="px-6 py-4 text-right">Tanggal</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y relative">
                                {laporan.length > 0 ? (
                                    laporan.slice(0, 5).map((item) => (
                                        <tr
                                            key={item.id}
                                            className="hover:bg-slate-50/80 transition-all cursor-pointer group"
                                            onClick={() => router.push(`/admin/laporan/${item.id}`)}
                                        >
                                            <td className="px-6 py-5">
                                                <span className="font-mono font-bold text-primary bg-primary/5 px-2 py-1 rounded border border-primary/10 text-xs">
                                                    {item.kode}
                                                </span>
                                            </td>
                                            <td className="px-6 py-5">
                                                <p className="font-semibold text-slate-800 max-w-xs truncate group-hover:text-primary transition-colors">{item.judul}</p>
                                                <p className="text-[9px] text-slate-400 mt-1 uppercase tracking-wider font-extrabold">{item.opd?.nama}</p>
                                            </td>
                                            <td className="px-6 py-5">
                                                {item.is_anonim ? (
                                                    <span className="text-slate-400 italic text-[11px] font-medium flex items-center gap-1.5">
                                                        <User className="h-3 w-3" /> ANONIM
                                                    </span>
                                                ) : (
                                                    <div className="text-slate-700 text-[11px] font-bold flex items-center gap-1.5">
                                                        <User className="h-3 w-3 text-slate-400" />
                                                        {item.nama_pelapor}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-6 py-5 text-center">
                                                <span className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase border shadow-sm ${item.status === 'selesai' ? 'bg-green-50 text-green-700 border-green-200' :
                                                    item.status === 'menunggu' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                                                        item.status === 'proses' ? 'bg-purple-50 text-purple-700 border-purple-200' :
                                                            'bg-blue-50 text-blue-700 border-blue-200'
                                                    }`}>
                                                    {item.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-5 text-right font-medium text-slate-400 text-[11px]">
                                                {format(new Date(item.created_at), "dd/MM/yy", { locale: id })}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-20 text-center text-slate-400 italic">
                                            Belum ada laporan masuk.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
