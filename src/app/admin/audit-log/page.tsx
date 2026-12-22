"use client";

import { useEffect, useState } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { getAuditLogs } from "@/lib/actions/audit";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, Search, RefreshCw, ShieldAlert } from "lucide-react";
import { toast } from "sonner";

const ACTION_FILTERS = [
    { value: "all", label: "Semua Aksi" },
    { value: "LOGIN_SUCCESS", label: "Login Sukses" },
    { value: "LOGIN_FAILED", label: "Login Gagal" },
    { value: "REPORT_STATUS_UPDATED", label: "Update Status Laporan" },
    { value: "REPORT_ASSIGNED", label: "Penugasan Petugas" },
    { value: "REPORT_SOFT_DELETED", label: "Arsip/Hapus Sementara" },
    { value: "REPORT_HARD_DELETED", label: "Hapus Permanen" },
    { value: "REPORT_RESTORED", label: "Pulihkan Laporan" },
    { value: "REPORT_EXPORTED", label: "Export Laporan" },
    { value: "USER_CREATED", label: "Buat User" },
    { value: "USER_ROLE_UPDATED", label: "Ubah Role User" },
    { value: "USER_STATUS_TOGGLED", label: "Aktif/Nonaktif User" },
    { value: "USER_PASSWORD_RESET", label: "Reset Password" },
    { value: "USER_DELETED", label: "Hapus User" },
    { value: "SETTINGS_UPDATED", label: "Ubah Pengaturan" },
    { value: "ATTACHMENT_DOWNLOADED", label: "Unduh Lampiran" },
    { value: "ATTACHMENT_ACCESS_DENIED", label: "Akses Lampiran Ditolak" },
];

function badgeStyle(action: string) {
    if (action.includes("FAILED") || action.includes("DENIED") || action.includes("HARD_DELETED")) {
        return "bg-rose-50 text-rose-700 border-rose-200";
    }
    if (action.includes("DELETED") || action.includes("RESET") || action.includes("SETTINGS")) {
        return "bg-amber-50 text-amber-700 border-amber-200";
    }
    if (action.includes("SUCCESS") || action.includes("CREATED") || action.includes("RESTORED")) {
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
    }
    return "bg-slate-100 text-slate-700 border-slate-200";
}

export default function AuditLogPage() {
    const [logs, setLogs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [action, setAction] = useState("all");

    const loadLogs = async (nextSearch = search, nextAction = action) => {
        setLoading(true);
        try {
            const data = await getAuditLogs({ search: nextSearch, action: nextAction, limit: 150 });
            setLogs(data);
        } catch (err: any) {
            console.error("Gagal memuat audit log:", err);
            toast.error(err?.message || "Akses ditolak atau gagal memuat audit log.");
            setLogs([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadLogs("", "all");
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleFilter = (e: React.FormEvent) => {
        e.preventDefault();
        loadLogs(search, action);
    };

    return (
        <AdminLayout title="Audit Log Keamanan" subtitle="Jejak Aktivitas Sistem (Khusus Pimpinan)">
            <Card className="border-slate-200 shadow-sm">
                <CardHeader>
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                        <div>
                            <CardTitle className="text-lg font-bold text-slate-900 flex items-center gap-2">
                                <ShieldAlert className="h-5 w-5 text-primary" /> Riwayat Aktivitas Sensitif
                            </CardTitle>
                            <CardDescription className="text-xs text-slate-500">
                                Mencatat login, perubahan status/penghapusan laporan, manajemen user, export data, dan akses lampiran.
                            </CardDescription>
                        </div>
                        <form onSubmit={handleFilter} className="flex flex-col sm:flex-row gap-2">
                            <select
                                value={action}
                                onChange={(e) => {
                                    setAction(e.target.value);
                                    loadLogs(search, e.target.value);
                                }}
                                className="h-9 rounded-md border border-slate-200 bg-white px-3 text-xs text-slate-700"
                            >
                                {ACTION_FILTERS.map((f) => (
                                    <option key={f.value} value={f.value}>
                                        {f.label}
                                    </option>
                                ))}
                            </select>
                            <div className="relative w-full sm:w-64">
                                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                                <Input
                                    placeholder="Cari email, IP, ID..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="pl-9 h-9 text-xs"
                                />
                            </div>
                            <Button type="submit" size="sm" variant="outline" className="h-9 gap-1.5 text-xs">
                                <RefreshCw className="h-3.5 w-3.5" /> Muat Ulang
                            </Button>
                        </form>
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    {loading ? (
                        <div className="p-12 text-center">
                            <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto" />
                            <p className="text-xs text-slate-500 mt-2">Memuat audit log...</p>
                        </div>
                    ) : logs.length === 0 ? (
                        <div className="p-12 text-center text-xs text-slate-500">
                            Belum ada data audit log yang sesuai filter.
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-xs text-left text-slate-600">
                                <thead className="bg-slate-50 text-slate-700 uppercase border-b border-slate-200">
                                    <tr>
                                        <th className="px-4 py-3 whitespace-nowrap">Waktu</th>
                                        <th className="px-4 py-3 whitespace-nowrap">Aksi</th>
                                        <th className="px-4 py-3 whitespace-nowrap">Aktor</th>
                                        <th className="px-4 py-3 whitespace-nowrap">Objek</th>
                                        <th className="px-4 py-3 whitespace-nowrap">IP</th>
                                        <th className="px-4 py-3">Detail</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {logs.map((log) => (
                                        <tr key={log.id} className="bg-white border-b border-slate-100 hover:bg-slate-50/50">
                                            <td className="px-4 py-3 whitespace-nowrap text-slate-500">
                                                {new Date(log.created_at).toLocaleString("id-ID", {
                                                    dateStyle: "short",
                                                    timeStyle: "medium",
                                                })}
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap">
                                                <Badge variant="outline" className={`text-[10px] font-bold ${badgeStyle(log.action)}`}>
                                                    {log.action}
                                                </Badge>
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap">
                                                <p className="font-semibold text-slate-800">{log.user_email || "Anonim / Publik"}</p>
                                                {log.user_role && (
                                                    <p className="text-[10px] uppercase text-slate-400">{log.user_role}</p>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap font-mono text-[11px]">
                                                {log.entity}
                                                {log.entity_id ? `:${log.entity_id.slice(0, 18)}` : ""}
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap font-mono text-[11px] text-slate-500">
                                                {log.ip_address || "-"}
                                            </td>
                                            <td className="px-4 py-3 font-mono text-[10px] text-slate-500 max-w-xs truncate">
                                                {log.details ? JSON.stringify(log.details) : "-"}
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
