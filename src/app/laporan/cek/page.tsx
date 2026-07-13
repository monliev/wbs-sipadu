import LaporanTracking from "@/components/laporan/LaporanTracking";
import PublicTrackingDetail from "@/components/laporan/PublicTrackingDetail";
import { getPublicReportDetail } from "@/lib/actions/public-tracking";
import { Shield } from "lucide-react";
import Link from "next/link";

export default async function LaporanCekPage({ searchParams }: { searchParams: Promise<{ kode?: string }> }) {
    const { kode } = await searchParams;
    const report = kode ? await getPublicReportDetail(kode) : null;

    return (
        <div className="min-h-screen bg-slate-50">
            <header className="px-4 lg:px-6 h-16 flex items-center border-b bg-white sticky top-0 z-50">
                <Link className="flex items-center justify-center" href="/">
                    <Shield className="h-6 w-6 text-primary" />
                    <span className="ml-2 text-xl font-bold tracking-tighter text-primary">SIPADU</span>
                </Link>
            </header>
            <main className="container py-12 mx-auto px-4">
                {report ? (
                    <PublicTrackingDetail report={report} />
                ) : (
                    <LaporanTracking />
                )}
            </main>
        </div>
    );
}
