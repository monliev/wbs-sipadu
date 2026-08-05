"use client";

import { useState } from "react";
import Link from "next/link";
import { 
    Shield, ArrowLeft, Scale, Award, HeartHandshake, EyeOff, ShieldCheck, 
    FileText, MessageSquare, Database, Cpu, Layers, HelpCircle, Code, 
    Binary, BarChart3, CheckCircle2, Server, Globe
} from "lucide-react";

export default function AboutPage() {
    const [activeTab, setActiveTab] = useState<"profile" | "features" | "stats">("profile");

    const stats = [
        { label: "Total File Kode", value: "142", desc: "Berkas (TSX, TS, CSS, JSON)", icon: FileText, percent: 85, color: "text-blue-600 bg-blue-50 border-blue-100" },
        { label: "Total Baris Kode", value: "16.240+", desc: "Baris logika & struktur antarmuka", icon: Code, percent: 92, color: "text-primary bg-red-50 border-red-100" },
        { label: "Tabel Relasional DB", value: "8 Tabel", desc: "Skema MySQL ternormalisasi", icon: Database, percent: 70, color: "text-amber-600 bg-amber-50 border-amber-100" },
    ];

    const techStack = [
        { name: "Next.js (App Router)", desc: "React framework dengan Server-Side Rendering (SSR) untuk load kilat dan Server Actions untuk keamanan pertukaran data.", icon: Cpu },
        { name: "Tailwind CSS & Shadcn UI", desc: "Komponen antarmuka visual modern, berkecepatan tinggi, responsif, dan ramah pengguna.", icon: Layers },
        { name: "Prisma ORM & MySQL", desc: "Object-Relational Mapping (ORM) yang otomatis memparameterisasi query untuk menangkal SQL Injection.", icon: Server },
        { name: "NextAuth.js & JWT", desc: "Sistem otentikasi sesi terenkripsi JWT dengan proteksi Google OAuth & Credentials Provider.", icon: ShieldCheck },
    ];

    return (
        <div className="flex flex-col min-h-screen bg-slate-50">
            {/* Header */}
            <header className="px-4 lg:px-6 h-16 flex items-center border-b bg-white sticky top-0 z-50 shadow-xs">
                <Link className="flex items-center justify-center gap-2" href="/">
                    <Shield className="h-6 w-6 text-primary" />
                    <span className="text-xl font-bold tracking-tighter text-primary">SIPADU</span>
                </Link>
                <nav className="ml-auto flex gap-4 sm:gap-6">
                    <Link className="text-sm font-medium hover:underline underline-offset-4 flex items-center gap-1 text-slate-600 hover:text-primary transition-colors" href="/">
                        <ArrowLeft className="h-4 w-4" /> Kembali ke Beranda
                    </Link>
                </nav>
            </header>

            <main className="flex-1">
                {/* Hero Section */}
                <section className="w-full py-16 bg-white border-b relative overflow-hidden">
                    <div className="absolute right-0 bottom-0 translate-x-12 translate-y-12 opacity-5 pointer-events-none">
                        <Binary className="h-96 w-96 text-slate-900" />
                    </div>
                    <div className="container px-4 md:px-6 mx-auto max-w-4xl text-center space-y-4">
                        <div className="inline-flex p-3 bg-red-50 text-primary rounded-full mb-2">
                            <ShieldCheck className="h-10 w-10" />
                        </div>
                        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl md:text-5xl text-slate-900 leading-tight">
                            Tentang <span className="text-primary">SIPADU</span> & Informasi Sistem
                        </h1>
                        <p className="mx-auto max-w-2xl text-slate-500 md:text-lg leading-relaxed">
                            Sistem Informasi Pengaduan Terpadu Inspektorat Kabupaten Trenggalek. Transparan, Akuntabel, dan Terlindungi.
                        </p>
                    </div>
                </section>

                {/* Tab Selector */}
                <section className="w-full bg-white border-b sticky top-16 z-45">
                    <div className="container px-4 md:px-6 mx-auto max-w-5xl">
                        <div className="flex border-b border-transparent gap-6 md:gap-8 justify-center">
                            <button
                                onClick={() => setActiveTab("profile")}
                                className={`py-4 text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
                                    activeTab === "profile"
                                        ? "border-primary text-primary"
                                        : "border-transparent text-slate-500 hover:text-slate-800"
                                }`}
                            >
                                <HelpCircle className="h-4 w-4" /> Profil & Dasar Hukum
                            </button>
                            <button
                                onClick={() => setActiveTab("features")}
                                className={`py-4 text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
                                    activeTab === "features"
                                        ? "border-primary text-primary"
                                        : "border-transparent text-slate-500 hover:text-slate-800"
                                }`}
                            >
                                <Layers className="h-4 w-4" /> Alur Kerja & Fitur
                            </button>
                            <button
                                onClick={() => setActiveTab("stats")}
                                className={`py-4 text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
                                    activeTab === "stats"
                                        ? "border-primary text-primary"
                                        : "border-transparent text-slate-500 hover:text-slate-800"
                                }`}
                            >
                                <Binary className="h-4 w-4" /> Di Balik Layar (Statistik & Teknologi)
                            </button>
                        </div>
                    </div>
                </section>

                {/* Tab Contents */}
                <section className="w-full py-12 md:py-20">
                    <div className="container px-4 md:px-6 mx-auto max-w-5xl">
                        
                        {/* TAB 1: Profile & Law */}
                        {activeTab === "profile" && (
                            <div className="space-y-16 animate-in fade-in duration-300">
                                {/* Vision & Mission */}
                                <div className="grid md:grid-cols-2 gap-8 items-stretch">
                                    <div className="bg-white p-8 rounded-2xl border shadow-xs flex flex-col justify-between hover:shadow-md transition-all duration-300">
                                        <div className="space-y-4">
                                            <div className="p-3 bg-red-50 rounded-xl w-fit">
                                                <Award className="h-6 w-6 text-primary" />
                                            </div>
                                            <h3 className="text-xl font-bold text-slate-900">Visi & Komitmen</h3>
                                            <p className="text-slate-600 text-sm leading-relaxed">
                                                Menjadi lembaga pengawas intern pemerintah daerah yang profesional, independen, dan berintegritas untuk mewujudkan tata kelola pemerintahan yang baik (*Good Governance*) di lingkungan Pemerintah Kabupaten Trenggalek.
                                            </p>
                                        </div>
                                    </div>
                                    <div className="bg-white p-8 rounded-2xl border shadow-xs flex flex-col justify-between hover:shadow-md transition-all duration-300">
                                        <div className="space-y-4">
                                            <div className="p-3 bg-red-50 rounded-xl w-fit">
                                                <HeartHandshake className="h-6 w-6 text-primary" />
                                            </div>
                                            <h3 className="text-xl font-bold text-slate-900">Misi Pelayanan</h3>
                                            <p className="text-slate-600 text-sm leading-relaxed">
                                                Menyediakan sarana pengaduan yang mudah diakses, memproses setiap laporan secara objektif dan rahasia, serta memberikan rekomendasi penyelesaian yang konstruktif untuk meningkatkan mutu pelayanan publik.
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Legal Basis */}
                                <div className="bg-white p-8 rounded-2xl border shadow-xs space-y-6">
                                    <div className="flex items-center gap-3 border-b pb-4">
                                        <div className="p-2.5 bg-red-50 rounded-lg text-primary">
                                            <Scale className="h-6 w-6" />
                                        </div>
                                        <h3 className="text-xl font-bold text-slate-900">Dasar Hukum</h3>
                                    </div>
                                    <div className="grid md:grid-cols-2 gap-6 text-sm text-slate-600">
                                        <div className="space-y-3">
                                            <p className="font-semibold text-slate-800">1. Undang-Undang Nomor 25 Tahun 2009 tentang Pelayanan Publik</p>
                                            <p className="leading-relaxed text-xs text-slate-500">
                                                Mengatur kewajiban penyelenggara pelayanan publik untuk menyediakan sarana pengaduan dan menindaklanjuti setiap pengaduan masyarakat.
                                            </p>
                                        </div>
                                        <div className="space-y-3">
                                            <p className="font-semibold text-slate-800">2. Undang-Undang Nomor 30 Tahun 2014 tentang Administrasi Pemerintahan</p>
                                            <p className="leading-relaxed text-xs text-slate-500">
                                                Menjadi landasan kepastian hukum dalam penyelenggaraan pemerintahan serta pengawasan internal terhadap dugaan penyalahgunaan wewenang.
                                            </p>
                                        </div>
                                        <div className="space-y-3 pt-3 md:pt-0">
                                            <p className="font-semibold text-slate-800">3. PP Nomor 12 Tahun 2017 tentang Pembinaan & Pengawasan Pemda</p>
                                            <p className="leading-relaxed text-xs text-slate-500">
                                                Melandasi fungsi audit, reviu, evaluasi, dan pemantauan oleh Inspektorat selaku Aparat Pengawasan Intern Pemerintah (APIP).
                                            </p>
                                        </div>
                                        <div className="space-y-3 pt-3 md:pt-0">
                                            <p className="font-semibold text-slate-800">4. Peraturan Bupati Trenggalek tentang Penanganan Pengaduan</p>
                                            <p className="leading-relaxed text-xs text-slate-500">
                                                Menetapkan alur operasional, standar waktu penanganan (SLA), dan mekanisme tindak lanjut atas aduan masyarakat di unit kerja Pemkab Trenggalek.
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Privacy Banner */}
                                <div className="bg-slate-900 text-white p-8 md:p-12 rounded-3xl space-y-6 relative overflow-hidden shadow-xl">
                                    <div className="absolute right-0 bottom-0 translate-x-12 translate-y-12 opacity-10">
                                        <EyeOff className="h-64 w-64" />
                                    </div>
                                    <div className="max-w-2xl space-y-4">
                                        <div className="inline-flex px-3 py-1 bg-white/10 rounded-full text-xs font-bold tracking-wider uppercase text-slate-300">
                                            Keamanan & Kerahasiaan Terjamin
                                        </div>
                                        <h3 className="text-2xl md:text-3xl font-bold tracking-tight">Kerahasiaan Identitas Pelapor</h3>
                                        <p className="text-slate-300 text-sm md:text-base leading-relaxed">
                                            Kami memahami bahwa privasi dan keamanan Anda adalah prioritas utama. SIPADU menggunakan enkripsi standar industri untuk melindungi nomor telepon dan data identitas Anda. Data pribadi Anda dienkripsi secara aman sebelum disimpan di server kami, memastikan tidak ada pihak eksternal maupun internal tanpa otoritas khusus yang dapat melacak identitas Anda.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* TAB 2: Features & Workflows */}
                        {activeTab === "features" && (
                            <div className="space-y-8 animate-in fade-in duration-300">
                                {/* Categories Section */}
                                <div className="bg-white p-8 rounded-2xl border shadow-xs space-y-6">
                                    <h3 className="text-xl font-bold text-slate-900 border-b pb-4">Tiga Saluran Pengaduan Utama</h3>
                                    <div className="grid md:grid-cols-3 gap-6">
                                        <div className="p-5 bg-slate-50 rounded-xl border border-slate-100 space-y-2">
                                            <p className="font-bold text-sm text-slate-900">1. Pengaduan Pelayanan</p>
                                            <p className="text-xs text-slate-500 leading-relaxed">Keluhan terkait kualitas, keterlambatan, atau pungutan liar pada pelayanan publik kedinasan.</p>
                                        </div>
                                        <div className="p-5 bg-slate-50 rounded-xl border border-slate-100 space-y-2">
                                            <p className="font-bold text-sm text-slate-900">2. Whistleblowing System (WBS)</p>
                                            <p className="text-xs text-slate-500 leading-relaxed">Dugaan korupsi, suap, gratifikasi, benturan kepentingan, atau penyalahgunaan anggaran daerah.</p>
                                        </div>
                                        <div className="p-5 bg-slate-50 rounded-xl border border-slate-100 space-y-2">
                                            <p className="font-bold text-sm text-slate-900">3. Pelanggaran ASN</p>
                                            <p className="text-xs text-slate-500 leading-relaxed">Tindakan indisipliner, pelanggaran kode etik, maupun ketidaknetralan ASN di Pemkab Trenggalek.</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Flow Chart Explanation */}
                                <div className="bg-white p-8 rounded-2xl border shadow-xs space-y-6">
                                    <h3 className="text-xl font-bold text-slate-900 border-b pb-4">Mekanisme Kerja & Fitur Pengguna</h3>
                                    <div className="grid md:grid-cols-2 gap-8 text-sm text-slate-600">
                                        <div className="space-y-4">
                                            <div className="flex items-start gap-3">
                                                <div className="p-1.5 bg-red-50 rounded-lg text-primary mt-0.5">
                                                    <CheckCircle2 className="h-4 w-4" />
                                                </div>
                                                <div>
                                                    <p className="font-bold text-slate-800">Pelacakan Token Interaktif</p>
                                                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">Masyarakat melacak status verifikasi laporan kapan saja secara privat menggunakan Kode Laporan dan Token unik yang digenerate oleh sistem.</p>
                                                </div>
                                            </div>
                                            <div className="flex items-start gap-3">
                                                <div className="p-1.5 bg-red-50 rounded-lg text-primary mt-0.5">
                                                    <CheckCircle2 className="h-4 w-4" />
                                                </div>
                                                <div>
                                                    <p className="font-bold text-slate-800">Obrolan Rahasia Dua Arah</p>
                                                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">Sistem memfasilitasi chat internal terenkripsi antara verifikator Inspektorat dengan pelapor secara anonim tanpa membuka nomor HP pelapor.</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="space-y-4">
                                            <div className="flex items-start gap-3">
                                                <div className="p-1.5 bg-red-50 rounded-lg text-primary mt-0.5">
                                                    <CheckCircle2 className="h-4 w-4" />
                                                </div>
                                                <div>
                                                    <p className="font-bold text-slate-800">Disposisi & Pendelegasian Kerja</p>
                                                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">Laporan ditelaah oleh pimpinan untuk didelegasikan langsung kepada staf/petugas verifikator kualifikasi khusus.</p>
                                                </div>
                                            </div>
                                            <div className="flex items-start gap-3">
                                                <div className="p-1.5 bg-red-50 rounded-lg text-primary mt-0.5">
                                                    <CheckCircle2 className="h-4 w-4" />
                                                </div>
                                                <div>
                                                    <p className="font-bold text-slate-800">Notifikasi WA Gateway & Audit Log</p>
                                                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">Setiap perubahan status laporan mencatat log riwayat rinci dan mengirimkan notifikasi WhatsApp instan kepada pelapor secara otomatis.</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* TAB 3: Stats & Behind the Scenes */}
                        {activeTab === "stats" && (
                            <div className="space-y-12 animate-in fade-in duration-300">
                                {/* Statistics Cards */}
                                <div className="grid gap-6 md:grid-cols-3">
                                    {stats.map((stat, idx) => {
                                        const Icon = stat.icon;
                                        return (
                                            <div key={idx} className="bg-white p-6 rounded-2xl border shadow-xs space-y-4 hover:shadow-md transition-shadow">
                                                <div className="flex justify-between items-center">
                                                    <div className={`p-2.5 rounded-lg border ${stat.color}`}>
                                                        <Icon className="h-5 w-5" />
                                                    </div>
                                                    <span className="text-xs font-bold text-slate-400">Verifikasi Log</span>
                                                </div>
                                                <div>
                                                    <p className="text-3xl font-extrabold text-slate-900 tracking-tight">{stat.value}</p>
                                                    <p className="text-xs font-bold text-slate-800 mt-1">{stat.label}</p>
                                                    <p className="text-[10px] text-slate-500 mt-0.5">{stat.desc}</p>
                                                </div>
                                                {/* Illustration Progress Bar */}
                                                <div className="w-full bg-slate-100 rounded-full h-1.5 mt-2">
                                                    <div 
                                                        className="bg-primary h-1.5 rounded-full" 
                                                        style={{ width: `${stat.percent}%` }}
                                                    ></div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* Tech Stack Cards */}
                                <div className="bg-white p-8 rounded-2xl border shadow-xs space-y-6">
                                    <h3 className="text-xl font-bold text-slate-900 border-b pb-4 flex items-center gap-2">
                                        <Cpu className="h-5 w-5 text-primary" /> Teknologi & Infrastruktur Kode
                                    </h3>
                                    <div className="grid md:grid-cols-2 gap-6">
                                        {techStack.map((tech, idx) => {
                                            const Icon = tech.icon;
                                            return (
                                                <div key={idx} className="flex gap-4 p-4 rounded-xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
                                                    <div className="p-2.5 bg-red-50 text-primary rounded-xl h-fit">
                                                        <Icon className="h-5 w-5" />
                                                    </div>
                                                    <div className="space-y-1">
                                                        <p className="font-bold text-slate-900 text-sm">{tech.name}</p>
                                                        <p className="text-xs text-slate-500 leading-relaxed">{tech.desc}</p>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Security Hardening Details */}
                                <div className="bg-white p-8 rounded-2xl border shadow-xs space-y-6">
                                    <h3 className="text-xl font-bold text-slate-900 border-b pb-4 flex items-center gap-2">
                                        <ShieldCheck className="h-5 w-5 text-primary" /> Protokol Pengerasan Keamanan (Security Hardening)
                                    </h3>
                                    <div className="grid md:grid-cols-2 gap-6 text-xs text-slate-600 leading-relaxed">
                                        <div className="space-y-3">
                                            <p className="font-bold text-slate-800">🛡️ IP Rate Limiting</p>
                                            <p className="text-slate-500">Membatasi laju request per IP untuk menangkal serangan banjir data (DoS/Spam) dan brute force login (Maks 5x login/15 menit, 5x laporan/30 menit).</p>
                                            
                                            <p className="font-bold text-slate-800">🛡️ Auto Logout (Idle Timeout)</p>
                                            <p className="text-slate-500">Sesi pengguna otomatis dinonaktifkan jika tidak ada aktivitas fisik (gerakan mouse, klik, scroll) selama 30 menit demi keamanan akun.</p>
                                        </div>
                                        <div className="space-y-3">
                                            <p className="font-bold text-slate-800">🛡️ Validasi & Sanitasi Berkas</p>
                                            <p className="text-slate-500">Berkas lampiran disanitasi ketat menggunakan Nanoid acak, disaring tipe MIME, dan disaring dari karakter Path Traversal (`..`, `/`, `\`).</p>

                                            <p className="font-bold text-slate-800">🛡️ Timing-Safe Comparison</p>
                                            <p className="text-slate-500">Menggunakan fungsi `crypto.timingSafeEqual` pada server untuk memverifikasi kecocokan token, melumpuhkan serangan tebakan waktu (timing attacks).</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                    </div>
                </section>
            </main>

            {/* Footer */}
            <footer className="py-6 w-full shrink-0 border-t bg-white">
                <div className="container px-4 md:px-6 mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
                    <p className="text-xs text-slate-500">© 2026 Inspektorat Kabupaten Trenggalek. Seluruh hak cipta dilindungi.</p>
                    <p className="text-xs text-slate-400">SIPADU - Di Balik Layar</p>
                </div>
            </footer>
        </div>
    );
}
