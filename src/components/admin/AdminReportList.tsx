"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getAllLaporan } from "@/lib/actions/admin";
import { restoreLaporan } from "@/lib/actions/admin-detail";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Search, Filter, ArrowRight, Loader2, User, FileText, Calendar, ChevronRight, RotateCcw, Archive, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import { toast } from "sonner";

export default function AdminReportList() {
    const router = useRouter();
    const [laporan, setLaporan] = useState<any[]>([]);
    const [filteredLaporan, setFilteredLaporan] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // View Mode & Filters
    const [viewMode, setViewMode] = useState<"aktif" | "terhapus">("aktif");
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("semua");
    const [restoringId, setRestoringId] = useState<string | null>(null);

    const loadData = (showDeleted: boolean) => {
        setIsLoading(true);
        getAllLaporan(undefined, showDeleted).then((data) => {
            setLaporan(data);
            setFilteredLaporan(data);
            setIsLoading(false);
        }).catch(err => {
            console.error("Failed to fetch reports:", err);
            setIsLoading(false);
        });
    };

    useEffect(() => {
        loadData(viewMode === "terhapus");
    }, [viewMode]);

    const handleRestore = async (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        setRestoringId(id);
        try {
            await restoreLaporan(id);
            toast.success("Laporan berhasil dipulihkan!");
            loadData(true);
        } catch (err: any) {
            toast.error(err.message || "Gagal memulihkan laporan.");
        } finally {
            setRestoringId(null);
        }
    };


    useEffect(() => {
        let result = laporan;

        // Apply Search
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            result = result.filter(item =>
                item.kode.toLowerCase().includes(term) ||
                item.judul.toLowerCase().includes(term) ||
                (item.nama_pelapor && item.nama_pelapor.toLowerCase().includes(term))
            );
        }

        // Apply Status Filter
        if (statusFilter !== "semua") {
            result = result.filter(item => item.status === statusFilter);
        }

        setFilteredLaporan(result);
    }, [searchTerm, statusFilter, laporan]);

    if (isLoading) return (
        <div className="p-20 text-center flex flex-col items-center gap-4">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-slate-500 font-medium">Memuat Daftar Laporan...</p>
        </div>
    );

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            {/* View Mode Tabs (Aktif vs Terhapus) */}
            <div className="flex border-b border-slate-200 gap-2">
                <button
                    onClick={() => setViewMode("aktif")}
                    className={`pb-3 px-4 font-bold text-sm border-b-2 transition-all flex items-center gap-2 ${
                        viewMode === "aktif"
                            ? "border-primary text-primary"
                            : "border-transparent text-slate-400 hover:text-slate-600"
                    }`}
                >
                    <FileText className="h-4 w-4" /> Laporan Aktif
                </button>
                <button
                    onClick={() => setViewMode("terhapus")}
                    className={`pb-3 px-4 font-bold text-sm border-b-2 transition-all flex items-center gap-2 ${
                        viewMode === "terhapus"
                            ? "border-red-500 text-red-600"
                            : "border-transparent text-slate-400 hover:text-slate-600"
                    }`}
                >
                    <Archive className="h-4 w-4 text-red-500" /> Terhapus / Disembunyikan
                </button>
            </div>

            <Card className="border-none shadow-sm bg-white">
                <CardHeader className="pb-3 border-b">
                    <CardTitle className="text-lg font-bold flex items-center gap-2">
                        <Filter className="h-5 w-5 text-primary" /> Filter & Pencarian
                    </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                            <Input
                                placeholder="Cari Kode, Judul, atau Nama Pelapor..."
                                className="pl-10 h-11 bg-slate-50 border-slate-200 focus:bg-white transition-all"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <div className="w-full md:w-56">
                            <Select value={statusFilter} onValueChange={setStatusFilter}>
                                <SelectTrigger className="h-11 bg-slate-50 border-slate-200">
                                    <div className="flex items-center gap-2">
                                        <div className={`w-2 h-2 rounded-full ${statusFilter === 'semua' ? 'bg-slate-400' :
                                            statusFilter === 'selesai' ? 'bg-green-500' :
                                                statusFilter === 'menunggu' ? 'bg-yellow-500' :
                                                    statusFilter === 'proses' ? 'bg-purple-500' :
                                                        'bg-blue-500'
                                            }`} />
                                        <SelectValue placeholder="Status Laporan" />
                                    </div>
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="semua">Semua Status</SelectItem>
                                    <SelectItem value="menunggu">Menunggu</SelectItem>
                                    <SelectItem value="proses">Diproses</SelectItem>
                                    <SelectItem value="selesai">Selesai</SelectItem>
                                    <SelectItem value="ditolak">Ditolak</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card className="border-none shadow-sm overflow-hidden bg-white">
                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b">
                                <tr>
                                    <th className="px-6 py-4 font-bold">Kode</th>
                                    <th className="px-6 py-4 font-bold">Laporan & Instansi</th>
                                    <th className="px-6 py-4 font-bold">Pelapor</th>
                                    <th className="px-6 py-4 font-bold">Tanggal</th>
                                    <th className="px-6 py-4 font-bold text-center">Status</th>
                                    <th className="px-6 py-4 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y border-b">
                                {filteredLaporan.length > 0 ? (
                                    filteredLaporan.map((item) => (
                                        <tr
                                            key={item.id}
                                            className="hover:bg-slate-50/80 transition-all group cursor-pointer"
                                            onClick={() => router.push(`/admin/laporan/${item.id}`)}
                                        >
                                            <td className="px-6 py-4">
                                                <span className="font-mono font-bold text-primary bg-primary/5 px-2 py-1 rounded border border-primary/10">
                                                    {item.kode}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <p className="font-semibold text-slate-900 max-w-sm truncate group-hover:text-primary transition-colors">{item.judul}</p>
                                                <p className="text-[10px] text-slate-500 mt-1 uppercase tracking-wider font-bold">{item.opd?.nama}</p>
                                            </td>
                                            <td className="px-6 py-4">
                                                {item.is_anonim ? (
                                                    <div className="flex items-center gap-1.5 text-slate-400">
                                                        <User className="h-3 w-3 italic" />
                                                        <span className="italic text-xs font-medium">ANONIM</span>
                                                    </div>
                                                ) : (
                                                    <div className="font-medium text-slate-700 text-xs flex items-center gap-1.5">
                                                        <User className="h-3 w-3 text-slate-400" />
                                                        {item.nama_pelapor}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-slate-500 text-xs font-medium">
                                                {format(new Date(item.created_at), "dd MMM yyyy", { locale: id })}
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                {viewMode === "terhapus" ? (
                                                    <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase border bg-red-50 text-red-700 border-red-200">
                                                        TERHAPUS / ARSIP
                                                    </span>
                                                ) : (
                                                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase border shadow-sm ${item.status === 'selesai' ? 'bg-green-50 text-green-700 border-green-200' :
                                                        item.status === 'menunggu' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                                                            item.status === 'proses' ? 'bg-purple-50 text-purple-700 border-purple-200' :
                                                                'bg-blue-50 text-blue-700 border-blue-200'
                                                        }`}>
                                                        {item.status}
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                {viewMode === "terhapus" ? (
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        className="text-xs font-bold gap-1 text-green-700 border-green-300 hover:bg-green-50"
                                                        onClick={(e) => handleRestore(e, item.id)}
                                                        disabled={restoringId === item.id}
                                                    >
                                                        <RotateCcw className={`h-3.5 w-3.5 ${restoringId === item.id ? 'animate-spin' : ''}`} />
                                                        {restoringId === item.id ? "Memulihkan..." : "Pulihkan"}
                                                    </Button>
                                                ) : (
                                                    <Button size="sm" variant="ghost" className="h-8 w-8 p-0 rounded-full group-hover:bg-primary group-hover:text-white transition-all shadow-none">
                                                        <ArrowRight className="h-4 w-4" />
                                                    </Button>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-20 text-center">
                                            <div className="flex flex-col items-center gap-2">
                                                <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center mb-2">
                                                    <Search className="h-6 w-6 text-slate-300" />
                                                </div>
                                                <p className="text-slate-500 font-medium capitalize">
                                                    {viewMode === "terhapus" ? "Tidak ada laporan terhapus" : "Tidak ada laporan ditemukan"}
                                                </p>
                                                <p className="text-xs text-slate-400 px-10">Coba ubah kata kunci pencarian atau filter status Anda.</p>
                                            </div>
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

