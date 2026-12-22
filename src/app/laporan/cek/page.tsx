import LaporanTracking from "@/components/laporan/LaporanTracking";
import PublicTrackingDetail from "@/components/laporan/PublicTrackingDetail";
import { getPublicReportDetail } from "@/lib/actions/public-tracking";
import { Shield, AlertCircle } from "lucide-react";
import Link from "next/link";

export default async function LaporanCekPage({ searchParams }: { searchParams: Promise<{ kode?: string; token?: string }> }) {
    const { kode, token } = await searchParams;
    
    let report = null;
    let errorMessage = "";

    if (kode) {
        if (!token) {
            errorMessage = "Akses ditolak: Token verifikasi diperlukan. Harap masukkan nomor WhatsApp Anda pada formulir di bawah untuk mengakses status laporan secara aman.";
        } else {
            try {
                report = await getPublicReportDetail(kode, token);
                if (!report) {
                    errorMessage = "Laporan dengan kode tersebut tidak ditemukan.";
                }
            } catch (error: any) {
                errorMessage = error.message || "Akses ditolak. Token tidak valid.";
            }
        }
    }

    // Serialisasi tanggal (Date) menjadi string ISO agar aman dikirim ke Client Component (anti client-side exception)
    const serializedReport = report ? {
        ...report,
        created_at: report.created_at.toISOString(),
        sla_deadline: report.sla_deadline.toISOString(),
        last_nudge_at: report.last_nudge_at ? report.last_nudge_at.toISOString() : null,
        pesan: report.pesan.map((msg: any) => ({
            ...msg,
            created_at: msg.created_at.toISOString()
        })),
        lampiran: report.lampiran
    } : null;

    return (
        <div className="min-h-screen bg-slate-50">
            <header className="px-4 lg:px-6 h-16 flex items-center border-b bg-white sticky top-0 z-50">
                <Link className="flex items-center justify-center" href="/">
                    <Shield className="h-6 w-6 text-primary" />
                    <span className="ml-2 text-xl font-bold tracking-tighter text-primary">SIPADU</span>
                </Link>
            </header>
            <main className="container py-12 mx-auto px-4">
                {serializedReport && token && !errorMessage ? (
                    <PublicTrackingDetail report={serializedReport} token={token} />
                ) : (
                    <div className="space-y-6">
                        {errorMessage && (
                            <div className="max-w-4xl mx-auto p-4 bg-destructive/10 border border-destructive/20 rounded-xl text-destructive text-sm flex items-center gap-2">
                                <AlertCircle className="h-5 w-5 shrink-0" />
                                <div>
                                    <p className="font-bold">Gagal Mengakses Pelacakan</p>
                                    <p className="text-xs opacity-90">{errorMessage}</p>
                                </div>
                            </div>
                        )}
                        <LaporanTracking />
                    </div>
                )}
            </main>
        </div>
    );
}

