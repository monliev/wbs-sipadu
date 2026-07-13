"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    LineChart, Line, PieChart, Pie, Cell, Legend
} from "recharts";
import {
    TrendingUp, Users, CheckCircle2, AlertCircle,
    Building2, Download, FileBarChart, PieChart as PieIcon
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { getPimpinanAnalytics } from "@/lib/actions/pimpinan-analytics";
import { getAllReportsForExport } from "@/lib/actions/export-reports";
import { Skeleton } from "@/components/ui/skeleton";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import "jspdf-autotable";

export default function PimpinanDashboard() {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [isExporting, setIsExporting] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await getPimpinanAnalytics();
                setData(res);
            } catch (error) {
                console.error("Failed to fetch analytics:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const exportToExcel = async () => {
        setIsExporting(true);
        try {
            const reports = await getAllReportsForExport();
            const workbook = new ExcelJS.Workbook();
            const worksheet = workbook.addWorksheet("Laporan SIPADU");

            worksheet.columns = [
                { header: "Kode", key: "kode", width: 15 },
                { header: "Judul", key: "judul", width: 30 },
                { header: "Pelapor", key: "pelapor", width: 20 },
                { header: "Instansi (OPD)", key: "opd", width: 25 },
                { header: "Status", key: "status", width: 12 },
                { header: "Tanggal", key: "tanggal", width: 20 },
                { header: "Jenis", key: "jenis", width: 15 },
            ];

            worksheet.addRows(reports);

            // Style header
            worksheet.getRow(1).font = { bold: true };
            worksheet.getRow(1).fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: 'FFE2E8F0' }
            };

            const buffer = await workbook.xlsx.writeBuffer();
            saveAs(new Blob([buffer]), `rekap_laporan_sipadu_${new Date().toISOString().split('T')[0]}.xlsx`);
        } catch (error) {
            console.error("Export failed:", error);
        } finally {
            setIsExporting(false);
        }
    };

    const exportToPDF = async () => {
        setIsExporting(true);
        try {
            const reports = await getAllReportsForExport();
            const doc = new jsPDF() as any;

            doc.text("Rekap Laporan Pengaduan SIPADU", 14, 15);
            doc.setFontSize(10);
            doc.text(`Unduh pada: ${new Date().toLocaleString('id-ID')}`, 14, 22);

            doc.autoTable({
                startY: 30,
                head: [['Kode', 'Judul', 'Pelapor', 'OPD', 'Status', 'Tanggal']],
                body: reports.map(r => [
                    r.kode,
                    r.judul.substring(0, 30),
                    r.pelapor,
                    r.opd,
                    r.status,
                    new Date(r.tanggal).toLocaleDateString('id-ID')
                ]),
                theme: 'striped',
                headStyles: { fillColor: [71, 85, 105] }
            });

            doc.save(`rekap_laporan_sipadu_${new Date().toISOString().split('T')[0]}.pdf`);
        } catch (error) {
            console.error("PDF Export failed:", error);
        } finally {
            setIsExporting(false);
        }
    };

    const COLORS = ['#ef4444', '#f59e0b', '#3b82f6', '#10b981', '#6366f1'];

    if (loading) {
        return (
            <div className="space-y-8 animate-pulse">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32 rounded-xl" />)}
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <Skeleton className="h-[400px] rounded-2xl" />
                    <Skeleton className="h-[400px] rounded-2xl" />
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8 pb-12">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900 italic">Executive Dashboard</h1>
                    <p className="text-slate-500 mt-1">Pantau performa pelayanan SIPADU secara real-time.</p>
                </div>
                <div className="flex gap-2">
                    <Button
                        variant="outline"
                        className="gap-2 shadow-sm border-slate-200"
                        onClick={exportToExcel}
                        disabled={isExporting}
                    >
                        <Download className="h-4 w-4" /> Excel
                    </Button>
                    <Button
                        variant="outline"
                        className="gap-2 shadow-sm border-slate-200"
                        onClick={exportToPDF}
                        disabled={isExporting}
                    >
                        <Download className="h-4 w-4" /> PDF
                    </Button>
                </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {[
                    { label: "Total Laporan", value: data.stats.total, icon: FileBarChart, color: "text-blue-600", bg: "bg-blue-50" },
                    { label: "Diterima/Selesai", value: data.stats.resolved, icon: CheckCircle2, color: "text-green-600", bg: "bg-green-50" },
                    { label: "Dalam Proses", value: data.stats.processing, icon: TrendingUp, color: "text-amber-600", bg: "bg-amber-50" },
                    { label: "Tingkat Selesai", value: `${data.stats.rate}%`, icon: Users, color: "text-purple-600", bg: "bg-purple-50" },
                ].map((stat, i) => (
                    <Card key={i} className="border-none shadow-sm hover:shadow-md transition-shadow transition-all hover:-translate-y-1">
                        <CardContent className="p-6 flex items-center gap-4">
                            <div className={`p-3 rounded-2xl ${stat.bg} ${stat.color}`}>
                                <stat.icon className="h-6 w-6" />
                            </div>
                            <div>
                                <p className="text-xs font-bold text-slate-500 uppercase tracking-tighter">{stat.label}</p>
                                <p className="text-2xl font-black text-slate-900">{stat.value}</p>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Trend Chart */}
                <Card className="border-none shadow-premium rounded-2xl overflow-hidden group">
                    <CardHeader className="bg-slate-50 group-hover:bg-slate-100 transition-colors">
                        <CardTitle className="text-lg flex items-center gap-2">
                            <TrendingUp className="h-5 w-5 text-primary" /> Tren Laporan 6 Bulan Terakhir
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-8">
                        <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={data.trendData}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                                    <Tooltip
                                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                        cursor={{ fill: '#f1f5f9' }}
                                    />
                                    <Bar dataKey="total" fill="#ef4444" radius={[6, 6, 0, 0]} barSize={40} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>

                {/* Status Distribution */}
                <Card className="border-none shadow-premium rounded-2xl overflow-hidden group">
                    <CardHeader className="bg-slate-50 group-hover:bg-slate-100 transition-colors">
                        <CardTitle className="text-lg flex items-center gap-2">
                            <PieIcon className="h-5 w-5 text-primary" /> Komposisi Status Laporan
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-8">
                        <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={data.statusData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={100}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {data.statusData.map((entry: any, index: number) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                    <Legend verticalAlign="bottom" height={36} iconType="circle" />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>

                {/* Top OPD Performance */}
                <Card className="lg:col-span-2 border-none shadow-premium rounded-2xl overflow-hidden group">
                    <CardHeader className="bg-slate-50 group-hover:bg-slate-100 transition-colors flex flex-row items-center justify-between">
                        <div>
                            <CardTitle className="text-lg flex items-center gap-2">
                                <Building2 className="h-5 w-5 text-primary" /> Top 5 Instansi (Laporan Terbanyak)
                            </CardTitle>
                            <CardDescription>Instansi dengan volume pengaduan tertinggi yang masuk.</CardDescription>
                        </div>
                        <AlertCircle className="h-5 w-5 text-slate-300" />
                    </CardHeader>
                    <CardContent className="pt-8">
                        <div className="h-[350px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={data.opdData} layout="vertical">
                                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                                    <XAxis type="number" hide />
                                    <YAxis
                                        dataKey="name"
                                        type="category"
                                        axisLine={false}
                                        tickLine={false}
                                        width={150}
                                        tick={{ fontSize: 12, fontWeight: 600, fill: '#1e293b' }}
                                    />
                                    <Tooltip
                                        cursor={{ fill: '#f8fafc' }}
                                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                    />
                                    <Bar dataKey="count" fill="#3b82f6" radius={[0, 6, 6, 0]} barSize={25} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
