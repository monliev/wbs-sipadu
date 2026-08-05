"use client";

import { useState } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { 
    Shield, ShieldCheck, Key, Lock, EyeOff, FileWarning, Clock, Users, 
    FileText, MessageSquare, FileSpreadsheet, KeyRound, Cpu, Layers, HelpCircle, 
    Database, CheckCircle2, AlertTriangle, Terminal, Settings
} from "lucide-react";

export default function SecurityInfoPage() {
    const [activeTab, setActiveTab] = useState<"security" | "features" | "tech">("security");

    const securityFeatures = [
        {
            title: "Enkripsi Nomor Telepon (AES-256-CBC)",
            description: "Nomor handphone pelapor dienkripsi di tingkat database menggunakan AES-256-CBC dengan dynamic IV (Initialization Vector). Data kontak pelapor tetap aman dalam bentuk ciphertext acak bahkan jika database bocor ke publik.",
            icon: Lock,
            color: "text-emerald-600 bg-emerald-50 border-emerald-100",
        },
        {
            title: "Pembatasan Request (IP Rate Limiting)",
            description: "Membatasi request per IP address klien untuk mencegah serangan brute-force dan DoS: Maksimal 5x coba login per 15 menit, 5x buat laporan per 30 menit, dan 30x pelacakan per 15 menit.",
            icon: ShieldCheck,
            color: "text-blue-600 bg-blue-50 border-blue-100",
        },
        {
            title: "Pemutusan Sesi Otomatis (Auto Logout - 30 Menit)",
            description: "Perlindungan ganda untuk mendeteksi ketidakaktifan pengguna. Sesi server (JWT) kedaluwarsa dalam 30 menit, dipadukan dengan pendeteksi aktivitas di sisi klien (mouse, click, scroll) untuk otomatis logout.",
            icon: Clock,
            color: "text-amber-600 bg-amber-50 border-amber-100",
        },
        {
            title: "Pengamanan Unggah Berkas (Upload Hardening)",
            description: "Validasi tipe MIME (JPEG, PNG, PDF) dan ukuran maksimal 5MB. Nama berkas diganti dengan string acak (Nanoid) dan dilengkapi proteksi anti directory-traversal (mencegah pembacaan berkas sistem / .env).",
            icon: FileWarning,
            color: "text-red-600 bg-red-50 border-red-100",
        },
        {
            title: "Otorisasi & Status Akun Real-Time",
            description: "Validasi session JWT dilakukan secara real-time langsung ke database setiap ada request. Jika akun petugas dinonaktifkan oleh Pimpinan, akses dashboard-nya akan terputus seketika.",
            icon: Users,
            color: "text-purple-600 bg-purple-50 border-purple-100",
        },
        {
            title: "Timing-Safe Token Matching",
            description: "Proses verifikasi token pelacakan publik menggunakan perbandingan waktu (timingSafeEqual). Hal ini mencegah peretas menebak kecocokan token valid melalui analisis kecepatan respons server.",
            icon: Key,
            color: "text-indigo-600 bg-indigo-50 border-indigo-100",
        },
    ];

    const systemFeatures = [
        {
            category: "Saluran Pengaduan",
            items: [
                { name: "Pengaduan Pelayanan", desc: "Keluhan terkait kualitas, keterlambatan, atau biaya tidak resmi pada pelayanan publik." },
                { name: "Whistleblowing (WBS)", desc: "Laporan rahasia dugaan korupsi, suap, gratifikasi, atau penyimpangan anggaran." },
                { name: "Pelanggaran ASN", desc: "Laporan pelanggaran disiplin, kode etik, atau penyalahgunaan wewenang oleh ASN." },
            ]
        },
        {
            category: "Pelacakan & Interaksi",
            items: [
                { name: "Token Pelacakan Rahasia", desc: "Akses pemantauan aman bagi pelapor menggunakan Kode Laporan dan Token unik hasil enkripsi." },
                { name: "Chat Dua Arah Anonim", desc: "Fitur komunikasi interaktif antara pelapor dan petugas verifikator tanpa membeberkan identitas pelapor." },
                { name: "Nudge Status Laporan", desc: "Pelapor dapat meminta pembaruan status laporan (nudge) sekali dalam 24 jam jika tidak ada respon." },
            ]
        },
        {
            category: "Modul Kerja Internal",
            items: [
                { name: "Disposisi & Penugasan", desc: "Pimpinan dapat mendisposisikan laporan masuk kepada staf verifikator yang sesuai." },
                { name: "Audit Trail (Riwayat Status)", desc: "Pencatatan log perubahan status laporan secara rinci mencakup nama pengubah, waktu, dan catatan alasan." },
                { name: "Ekspor Laporan & BAP", desc: "Ekspor data rekapitulasi ke berkas Excel dan cetak Berita Acara Pemeriksaan (BAP) Chat ke format PDF." },
            ]
        }
    ];

    const techStack = [
        {
            category: "Frontend & Core Framework",
            techs: [
                { name: "Next.js (App Router)", desc: "React framework dengan Server-Side Rendering (SSR) untuk load secepat kilat dan Server Actions untuk keamanan pertukaran data tanpa membuka REST API endpoint." },
                { name: "Tailwind CSS & Shadcn UI", desc: "Framework CSS utilitas dan komponen UI premium modern untuk menghasilkan tampilan responsif, mulus, dan konsisten." },
            ]
        },
        {
            category: "Backend & Data Layer",
            techs: [
                { name: "MySQL Database", desc: "Sistem manajemen basis data relasional yang andal untuk menyimpan data pengaduan, riwayat, dan pengguna secara terstruktur." },
                { name: "Prisma ORM", desc: "Object-Relational Mapping (ORM) modern yang otomatis melakukan parameterisasi query, menghilangkan risiko serangan SQL Injection." },
            ]
        },
        {
            category: "Keamanan & Utilitas",
            techs: [
                { name: "NextAuth.js", desc: "Standard otentikasi aman menggunakan JSON Web Tokens (JWT), dilengkapi dengan proteksi Google OAuth serta Credentials Provider." },
                { name: "Zod Schema Validation", desc: "Validasi tipe data berlapis pada formulir pengaduan dan login baik di sisi klien (browser) maupun sisi server." },
                { name: "WhatsApp Gateway API", desc: "Integrasi sistem notifikasi real-time untuk mengirim pemberitahuan perubahan status laporan langsung ke nomor WhatsApp pelapor." },
            ]
        }
    ];

    return (
        <AdminLayout title="Informasi Keamanan & Sistem" subtitle="Dokumentasi Teknis & Arsitektur">
            <div className="space-y-8">
                {/* Header Banner */}
                <div className="bg-slate-900 text-white rounded-2xl p-6 md:p-8 relative overflow-hidden shadow-lg border border-slate-800">
                    <div className="absolute right-0 bottom-0 translate-x-12 translate-y-12 opacity-10">
                        <Shield className="h-64 w-64" />
                    </div>
                    <div className="max-w-2xl space-y-4">
                        <div className="inline-flex px-3 py-1 bg-primary/20 text-primary border border-primary/30 rounded-full text-xs font-bold uppercase tracking-wider">
                            Verified Architecture
                        </div>
                        <h3 className="text-2xl md:text-3xl font-extrabold tracking-tight">Pusat Informasi & Spesifikasi Sistem</h3>
                        <p className="text-slate-400 text-sm leading-relaxed">
                            Dokumentasi terintegrasi mengenai protokol keamanan (*security hardening*), modul fitur pengaduan, serta spesifikasi teknologi yang digunakan di dalam platform SIPADU.
                        </p>
                    </div>
                </div>

                {/* Tab Selector */}
                <div className="flex border-b border-slate-200 gap-6">
                    <button
                        onClick={() => setActiveTab("security")}
                        className={`pb-3 text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
                            activeTab === "security"
                                ? "border-primary text-primary"
                                : "border-transparent text-slate-500 hover:text-slate-800"
                        }`}
                    >
                        <ShieldCheck className="h-4 w-4" /> Keamanan & Privasi
                    </button>
                    <button
                        onClick={() => setActiveTab("features")}
                        className={`pb-3 text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
                            activeTab === "features"
                                ? "border-primary text-primary"
                                : "border-transparent text-slate-500 hover:text-slate-800"
                        }`}
                    >
                        <Layers className="h-4 w-4" /> Fitur & Fungsi Aplikasi
                    </button>
                    <button
                        onClick={() => setActiveTab("tech")}
                        className={`pb-3 text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
                            activeTab === "tech"
                                ? "border-primary text-primary"
                                : "border-transparent text-slate-500 hover:text-slate-800"
                        }`}
                    >
                        <Cpu className="h-4 w-4" /> Teknologi & Library
                    </button>
                </div>

                {/* Tab Content: Security */}
                {activeTab === "security" && (
                    <div className="space-y-8 animate-in fade-in duration-300">
                        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {securityFeatures.map((feat, index) => {
                                const Icon = feat.icon;
                                return (
                                    <div key={index} className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md hover:translate-y-[-2px] transition-all duration-300 flex flex-col justify-between">
                                        <div className="space-y-4">
                                            <div className={`p-3 rounded-xl border w-fit ${feat.color}`}>
                                                <Icon className="h-6 w-6" />
                                            </div>
                                            <h4 className="text-sm font-bold text-slate-900">{feat.title}</h4>
                                            <p className="text-xs text-slate-500 leading-relaxed">{feat.description}</p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="bg-white rounded-xl border border-slate-200 p-6 md:p-8 space-y-6">
                            <div className="flex items-center gap-3 border-b pb-4">
                                <div className="p-2 bg-slate-100 rounded-lg text-slate-700">
                                    <Shield className="h-6 w-6" />
                                </div>
                                <h4 className="text-base font-bold text-slate-900">Kepatuhan Keamanan & Framework</h4>
                            </div>
                            <div className="grid md:grid-cols-2 gap-6 text-sm text-slate-600">
                                <div className="space-y-2">
                                    <p className="font-semibold text-slate-800 text-xs">1. Pencegahan OWASP Top 10</p>
                                    <p className="leading-relaxed text-xs text-slate-500">
                                        Arsitektur sistem SIPADU didesain untuk mencegah celah keamanan utama seperti Broken Access Control, Cryptographic Failures, Injection (SQL), dan Security Misconfiguration (lewat konfigurasi CSP yang ketat).
                                    </p>
                                </div>
                                <div className="space-y-2">
                                    <p className="font-semibold text-slate-800 text-xs">2. Keamanan Lapisan Transportasi (SSL/TLS)</p>
                                    <p className="leading-relaxed text-xs text-slate-500">
                                        Seluruh komunikasi data dilindungi melalui enkripsi SSL/TLS (HTTPS). Cookie sesi NextAuth dilindungi dengan bendera secure untuk menghindari pencurian token di jaringan publik.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Tab Content: Features */}
                {activeTab === "features" && (
                    <div className="space-y-8 animate-in fade-in duration-300">
                        {systemFeatures.map((cat, index) => (
                            <div key={index} className="bg-white rounded-xl border border-slate-200 p-6 md:p-8 space-y-6">
                                <h4 className="text-base font-bold text-slate-900 border-b pb-3">{cat.category}</h4>
                                <div className="grid gap-6 md:grid-cols-3">
                                    {cat.items.map((item, itemIdx) => (
                                        <div key={itemIdx} className="space-y-2 p-4 bg-slate-50 rounded-lg border border-slate-100">
                                            <p className="font-bold text-xs text-slate-900">{item.name}</p>
                                            <p className="text-[11px] text-slate-500 leading-relaxed">{item.desc}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Tab Content: Tech Stack */}
                {activeTab === "tech" && (
                    <div className="space-y-8 animate-in fade-in duration-300">
                        {techStack.map((cat, index) => (
                            <div key={index} className="bg-white rounded-xl border border-slate-200 p-6 md:p-8 space-y-6">
                                <h4 className="text-base font-bold text-slate-900 border-b pb-3">{cat.category}</h4>
                                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                                    {cat.techs.map((tech, techIdx) => (
                                        <div key={techIdx} className="space-y-2 p-5 border border-slate-100 rounded-xl bg-slate-50 hover:bg-white hover:shadow-xs transition-all duration-200">
                                            <p className="font-bold text-xs text-primary">{tech.name}</p>
                                            <p className="text-[11px] text-slate-500 leading-relaxed">{tech.desc}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
