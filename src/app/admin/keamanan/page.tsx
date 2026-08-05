import AdminLayout from "@/components/admin/AdminLayout";
import { Shield, ShieldCheck, Key, Lock, EyeOff, FileWarning, Clock, Users } from "lucide-react";

export default function SecurityInfoPage() {
    const securityFeatures = [
        {
            title: "Enkripsi Nomor Telepon (AES-256-CBC)",
            description: "Nomor handphone pelapor otomatis dienkripsi secara acak di tingkat database menggunakan standard industri AES-256-CBC dengan dynamic IV (Initialization Vector). Data pelapor tidak dapat dibaca meskipun database bocor ke publik.",
            icon: Lock,
            color: "text-emerald-600 bg-emerald-50 border-emerald-100",
        },
        {
            title: "Pembatasan Request (IP Rate Limiting)",
            description: "Mencegah serangan brute-force dan banjir data (DoS/Spam) dengan membatasi request per IP address klien: Maksimal 5x coba login per 15 menit, 5x buat laporan per 30 menit, dan 30x pelacakan per 15 menit.",
            icon: ShieldCheck,
            color: "text-blue-600 bg-blue-50 border-blue-100",
        },
        {
            title: "Pemutusan Sesi Otomatis (Auto Logout - 30 Menit)",
            description: "Perlindungan ganda untuk mendeteksi ketidakaktifan pengguna. Sesi server (JWT) kedaluwarsa dalam 30 menit, dipadukan dengan pendeteksi aktivitas di sisi klien (mouse, click, scroll) untuk otomatis logout saat idle.",
            icon: Clock,
            color: "text-amber-600 bg-amber-50 border-amber-100",
        },
        {
            title: "Pengamanan Unggah Berkas (Upload Hardening)",
            description: "Validasi ketat tipe MIME (JPEG, PNG, PDF) dan ukuran maksimum 5MB. Nama berkas di-generate ulang dengan string acak (Nanoid). Dilengkapi proteksi anti directory-traversal (mencegah akses berkas sistem / .env).",
            icon: FileWarning,
            color: "text-red-600 bg-red-50 border-red-100",
        },
        {
            title: "Otorisasi & Akun Real-Time",
            description: "Validasi session JWT dilakukan secara real-time langsung ke database setiap ada request. Jika akun petugas dinonaktifkan oleh Pimpinan, akses dashboard-nya akan terputus seketika tanpa menunggu token kedaluwarsa.",
            icon: Users,
            color: "text-purple-600 bg-purple-50 border-purple-100",
        },
        {
            title: "Timing-Safe Token Matching",
            description: "Proses verifikasi token pelacakan publik menggunakan perbandingan aman waktu (timingSafeEqual). Hal ini mencegah peretas menebak kecocokan token valid melalui analisis kecepatan waktu respons server.",
            icon: Key,
            color: "text-indigo-600 bg-indigo-50 border-indigo-100",
        },
    ];

    return (
        <AdminLayout title="Informasi Keamanan & Sistem" subtitle="Sistem Penguatan Keamanan SIPADU">
            <div className="space-y-8">
                {/* Header Banner */}
                <div className="bg-slate-900 text-white rounded-2xl p-6 md:p-8 relative overflow-hidden shadow-lg">
                    <div className="absolute right-0 bottom-0 translate-x-12 translate-y-12 opacity-10">
                        <Shield className="h-64 w-64" />
                    </div>
                    <div className="max-w-2xl space-y-4">
                        <div className="inline-flex px-3 py-1 bg-primary/20 text-primary border border-primary/30 rounded-full text-xs font-bold uppercase tracking-wider">
                            Security Standard: Verified
                        </div>
                        <h3 className="text-2xl md:text-3xl font-extrabold tracking-tight">Status Keamanan Sistem Aktif</h3>
                        <p className="text-slate-400 text-sm md:text-base leading-relaxed">
                            Platform SIPADU telah dikeraskan (*hardened*) untuk menjamin kerahasiaan identitas masyarakat pelapor dan mencegah celah manipulasi sistem oleh pihak eksternal maupun internal.
                        </p>
                    </div>
                </div>

                {/* Features Grid */}
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {securityFeatures.map((feat, index) => {
                        const Icon = feat.icon;
                        return (
                            <div key={index} className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md hover:translate-y-[-2px] transition-all duration-300 flex flex-col justify-between">
                                <div className="space-y-4">
                                    <div className={`p-3 rounded-xl border w-fit ${feat.color}`}>
                                        <Icon className="h-6 w-6" />
                                    </div>
                                    <h4 className="text-base font-bold text-slate-900">{feat.title}</h4>
                                    <p className="text-xs text-slate-500 leading-relaxed">{feat.description}</p>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Framework & Compliance */}
                <div className="bg-white rounded-xl border border-slate-200 p-6 md:p-8 space-y-6">
                    <div className="flex items-center gap-3 border-b pb-4">
                        <div className="p-2 bg-slate-100 rounded-lg text-slate-700">
                            <Shield className="h-6 w-6" />
                        </div>
                        <h4 className="text-lg font-bold text-slate-900">Kepatuhan Keamanan & Framework</h4>
                    </div>
                    <div className="grid md:grid-cols-2 gap-6 text-sm text-slate-600">
                        <div className="space-y-2">
                            <p className="font-semibold text-slate-800">1. Pencegahan OWASP Top 10</p>
                            <p className="leading-relaxed text-xs">
                                Arsitektur sistem SIPADU didesain untuk mencegah celah keamanan utama seperti Broken Access Control, Cryptographic Failures, Injection (SQL), dan Security Misconfiguration (lewat konfigurasi CSP yang ketat).
                            </p>
                        </div>
                        <div className="space-y-2">
                            <p className="font-semibold text-slate-800">2. Keamanan Lapisan Transportasi (SSL/TLS)</p>
                            <p className="leading-relaxed text-xs">
                                Seluruh komunikasi data dilindungi melalui enkripsi SSL/TLS (HTTPS). Cookie sesi NextAuth dilindungi dengan bendera secure untuk menghindari pencurian token di jaringan publik.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
