import LaporanWizard from "@/components/laporan/LaporanWizard";
import { Shield } from "lucide-react";
import Link from "next/link";

export default function LaporanBaruPage() {
    return (
        <div className="min-h-screen bg-slate-50">
            <header className="px-4 lg:px-6 h-16 flex items-center border-b bg-white sticky top-0 z-50">
                <Link className="flex items-center justify-center" href="/">
                    <Shield className="h-6 w-6 text-primary" />
                    <span className="ml-2 text-xl font-bold tracking-tighter text-primary">SIPADU</span>
                </Link>
            </header>
            <main className="container py-12 mx-auto">
                <div className="mb-8 text-center max-w-2xl mx-auto px-4">
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">Buat Laporan Baru</h1>
                    <p className="mt-2 text-slate-500">
                        Sampaikan pengaduan Anda secara detail untuk membantu kami melakukan investigasi dengan lebih efektif.
                    </p>
                </div>
                <LaporanWizard />
            </main>
        </div>
    );
}
