"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { getAllLaporan } from "@/lib/actions/admin";
import { restoreLaporan } from "@/lib/actions/admin-detail";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Search, Filter, ArrowRight, Loader2, User, FileText, RotateCcw, Archive, ChevronLeft, ChevronRight, AlertCircle } from "lucide-react";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import { toast } from "sonner";

const PAGE_SIZE = 15;

export default function AdminReportList() {
    const router = useRouter();
    const { data: session } = useSession();
    const isPimpinan = (session?.user as any)?.role === "pimpinan";
    const [laporan, setLaporan] = useState<any[]>([]);
    const [filteredLaporan, setFilteredLaporan] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // View Mode, Filters & Pagination
    const [viewMode, setViewMode] = useState<"aktif" | "terhapus">("aktif");
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("semua");
    const [jenisFilter, setJenisFilter] = useState("semua");
    const [opdFilter, setOpdFilter] = useState("semua");
    const [page, setPage] = useState(1);
    const [restoringId, setRestoringId] = useState<string | null>(null);

    const opdOptions = useMemo(() => {
        const seen = new Map<string, string>();
        for (const item of laporan) {
            if (item.opd?.id && item.opd?.nama) {
                seen.set(String(item.opd.id), item.opd.singkatan || item.opd.nama);
            }
        }
        return Array.from(seen.entries()).sort((a, b) => a[1].localeCompare(b[1]));
    }, [laporan]);

    const loadData = (showDeleted: boolean) => {
        setIsLoading(true);
        getAllLaporan(showDeleted).then((data) => {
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

        // Apply Jenis Filter
        if (jenisFilter !== "semua") {
            result = result.filter(item => item.jenis === jenisFilter);
        }

        // Apply OPD Filter
        if (opdFilter !== "semua") {
            result = result.filter(item => String(item.opd?.id) === opdFilter);
        }

        setFilteredLaporan(result);
        setPage(1);
    }, [searchTerm, statusFilter, jenisFilter, opdFilter, laporan]);

    const totalPages = Math.max(1, Math.ceil(filteredLaporan.length / PAGE_SIZE));
    const paginatedLaporan = useMemo(() => {
        const start = (page - 1) * PAGE_SIZE;
        return filteredLaporan.slice(start, start + PAGE_SIZE);
    }, [filteredLaporan, page]);

    const isOverdue = (item: any) =>
        viewMode === "aktif" &&
        item.sla_deadline &&
        item.status !== "selesai" &&
        item.status !== "ditolak" &&
        new Date(item.sla_deadline).getTime() < Date.now();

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
                {isPimpinan && (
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
                )}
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
                        <div className="w-full md:w-44">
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
                                    <SelectItem value="verifikasi">Verifikasi</SelectItem>
                                    <SelectItem value="klarifikasi">Klarifikasi</SelectItem>
                                    <SelectItem value="proses">Diproses</SelectItem>
                                    <SelectItem value="selesai">Selesai</SelectItem>
                                    <SelectItem value="ditolak">Ditolak</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="w-full md:w-40">
                            <Select value={jenisFilter} onValueChange={setJenisFilter}>
                                <SelectTrigger className="h-11 bg-slate-50 border-slate-200">
                                    <SelectValue placeholder="Jenis" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="semua">Semua Jenis</SelectItem>
                                    <SelectItem value="pengaduan">Pengaduan</SelectItem>
                                    <SelectItem value="wbs">WBS</SelectItem>
                                    <SelectItem value="asn">ASN</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="w-full md:w-52">
                            <Select value={opdFilter} onValueChange={setOpdFilter}>
                                <SelectTrigger className="h-11 bg-slate-50 border-slate-200">
                                    <SelectValue placeholder="OPD / Instansi" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="semua">Semua OPD</SelectItem>
                                    {opdOptions.map(([opdId, opdName]) => (
                                        <SelectItem key={opdId} value={opdId}>{opdName}</SelectItem>
                                    ))}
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
                                {paginatedLaporan.length > 0 ? (
                                    paginatedLaporan.map((item) => (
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
                                                <div className="flex flex-wrap items-center gap-2 mt-1">
                                                    <p className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">{item.opd?.nama}</p>
                                                    {isOverdue(item) && (
                                                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 text-[9px] font-bold uppercase">
                                                            <AlertCircle className="h-2.5 w-2.5" /> Lewat SLA
                                                        </span>
                                                    )}
                                                </div>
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
                    {filteredLaporan.length > PAGE_SIZE && (
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-6 py-4 bg-slate-50/50 border-t text-xs text-slate-600">
                            <p>
                                Menampilkan {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filteredLaporan.length)} dari {filteredLaporan.length} laporan
                            </p>
                            <div className="flex items-center gap-2">
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    disabled={page <= 1}
                                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                                    className="h-8 gap-1 text-xs"
                                >
                                    <ChevronLeft className="h-3.5 w-3.5" /> Sebelumnya
                                </Button>
                                <span className="font-semibold px-2">
                                    {page} / {totalPages}
                                </span>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    disabled={page >= totalPages}
                                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                    className="h-8 gap-1 text-xs"
                                >
                                    Berikutnya <ChevronRight className="h-3.5 w-3.5" />
                                </Button>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}

