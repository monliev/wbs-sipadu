"use client";

import { useEffect, useState } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { getNotificationLog } from "@/lib/actions/notifikasi";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Loader2, Search, CheckCircle2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

export default function NotificationLogPage() {
    const [logs, setLogs] = useState<any[]>([]);
    const [filteredLogs, setFilteredLogs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        getNotificationLog()
            .then((data) => {
                setLogs(data);
                setFilteredLogs(data);
                setLoading(false);
            })
            .catch((err) => {
                console.error("Gagal memuat log notifikasi:", err);
                toast.error("Gagal memuat log notifikasi.");
                setLoading(false);
            });
    }, []);

    useEffect(() => {
        if (!searchTerm) {
            setFilteredLogs(logs);
            return;
        }
        const term = searchTerm.toLowerCase();
        const filtered = logs.filter(
            (log) =>
                log.laporan?.kode?.toLowerCase().includes(term) ||
                log.laporan?.judul?.toLowerCase().includes(term) ||
                log.isi.toLowerCase().includes(term) ||
                log.jenis.toLowerCase().includes(term)
        );
        setFilteredLogs(filtered);
    }, [searchTerm, logs]);

    return (
        <AdminLayout title="Log Notifikasi WhatsApp" subtitle="Pemantauan Riwayat Pesan Keluar">
            <Card className="border-slate-200 shadow-sm">
                <CardHeader>
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        <div>
                            <CardTitle className="text-lg font-bold text-slate-900">Riwayat Pengiriman Pesan</CardTitle>
                            <CardDescription className="text-xs text-slate-500">
                                Pantau pengiriman pesan otomatis ke WhatsApp pelapor secara real-time.
                            </CardDescription>
                        </div>
                        <div className="relative w-full md:w-80">
                            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                            <Input
                                placeholder="Cari kode laporan, isi, jenis..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-9 text-xs border-slate-200 focus-visible:ring-primary"
                            />
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    {loading ? (
                        <div className="p-12 text-center">
                            <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto" />
                            <p className="text-xs text-slate-500 mt-2 font-medium">Memuat log notifikasi...</p>
                        </div>
                    ) : filteredLogs.length === 0 ? (
                        <div className="p-12 text-center text-slate-500 text-xs">
                            Tidak ditemukan riwayat notifikasi.
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left text-slate-500">
                                <thead className="text-xs text-slate-700 uppercase bg-slate-50 border-b border-slate-200">
                                    <tr>
                                        <th scope="col" className="px-6 py-3 w-[120px]">Kode Laporan</th>
                                        <th scope="col" className="px-6 py-3 w-[150px]">Jenis Pesan</th>
                                        <th scope="col" className="px-6 py-3">Isi Notifikasi</th>
                                        <th scope="col" className="px-6 py-3 w-[130px] text-center">Status</th>
                                        <th scope="col" className="px-6 py-3 w-[180px]">Waktu Kirim</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredLogs.map((log) => (
                                        <tr key={log.id} className="bg-white border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                                            <td className="px-6 py-4 font-bold text-xs text-primary">
                                                {log.laporan?.kode || "N/A"}
                                            </td>
                                            <td className="px-6 py-4 text-xs font-medium text-slate-700">
                                                <span className="px-2 py-0.5 bg-slate-100 rounded text-[10px] uppercase font-bold tracking-tight">
                                                    {log.jenis === "REPORT_CREATED" ? "Baru Masuk" : "Update Status"}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-xs text-slate-600 whitespace-pre-line leading-relaxed max-w-md truncate">
                                                {log.isi}
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                {log.status_kirim ? (
                                                    <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px] gap-1 mx-auto w-fit">
                                                        <CheckCircle2 className="h-3 w-3" /> Sukses
                                                    </Badge>
                                                ) : (
                                                    <Badge variant="outline" className="bg-rose-50 text-rose-700 border-rose-200 text-[10px] gap-1 mx-auto w-fit">
                                                        <AlertTriangle className="h-3 w-3" /> Gagal / Simulasi
                                                    </Badge>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-xs text-slate-500">
                                                {new Date(log.created_at).toLocaleString("id-ID", {
                                                    dateStyle: "medium",
                                                    timeStyle: "short",
                                                })}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </CardContent>
            </Card>
        </AdminLayout>
    );
}
