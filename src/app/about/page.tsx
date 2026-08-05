import Link from "next/link";
import { Shield, ArrowLeft, Scale, Award, HeartHandshake, EyeOff, ShieldCheck } from "lucide-react";

export default function AboutPage() {
    return (
        <div className="flex flex-col min-h-screen bg-slate-50">
            {/* Header */}
            <header className="px-4 lg:px-6 h-16 flex items-center border-b bg-white sticky top-0 z-50">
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
                <section className="w-full py-16 bg-white border-b">
                    <div className="container px-4 md:px-6 mx-auto max-w-4xl text-center space-y-4">
                        <div className="inline-flex p-3 bg-red-50 text-primary rounded-full mb-2">
                            <ShieldCheck className="h-10 w-10" />
                        </div>
                        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl md:text-5xl text-slate-900">
                            Tentang <span className="text-primary">SIPADU</span>
                        </h1>
                        <p className="mx-auto max-w-2xl text-slate-500 md:text-lg leading-relaxed">
                            Sistem Informasi Pengaduan Terpadu merupakan platform resmi Inspektorat Kabupaten Trenggalek untuk mendukung terciptanya pemerintahan yang bersih, transparan, dan akuntabel.
                        </p>
                    </div>
                </section>

                {/* Content Sections */}
                <section className="w-full py-12 md:py-20">
                    <div className="container px-4 md:px-6 mx-auto max-w-5xl space-y-16">
                        {/* Vision & Mission */}
                        <div className="grid md:grid-cols-2 gap-8 items-stretch">
                            <div className="bg-white p-8 rounded-2xl border shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow duration-300">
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
                            <div className="bg-white p-8 rounded-2xl border shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow duration-300">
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
                        <div className="bg-white p-8 rounded-2xl border shadow-sm space-y-6">
                            <div className="flex items-center gap-3 border-b pb-4">
                                <div className="p-2.5 bg-red-50 rounded-lg text-primary">
                                    <Scale className="h-6 w-6" />
                                </div>
                                <h3 className="text-xl font-bold text-slate-900">Dasar Hukum</h3>
                            </div>
                            <div className="grid md:grid-cols-2 gap-6 text-sm text-slate-600">
                                <div className="space-y-3">
                                    <p className="font-semibold text-slate-800">1. Undang-Undang Nomor 25 Tahun 2009 tentang Pelayanan Publik</p>
                                    <p className="leading-relaxed">
                                        Mengatur kewajiban penyelenggara pelayanan publik untuk menyediakan sarana pengaduan dan menindaklanjuti setiap pengaduan masyarakat.
                                    </p>
                                </div>
                                <div className="space-y-3">
                                    <p className="font-semibold text-slate-800">2. Undang-Undang Nomor 30 Tahun 2014 tentang Administrasi Pemerintahan</p>
                                    <p className="leading-relaxed">
                                        Menjadi landasan kepastian hukum dalam penyelenggaraan pemerintahan serta pengawasan internal terhadap dugaan penyalahgunaan wewenang.
                                    </p>
                                </div>
                                <div className="space-y-3 pt-3 md:pt-0">
                                    <p className="font-semibold text-slate-800">3. Peraturan Pemerintah Nomor 12 Tahun 2017</p>
                                    <p className="leading-relaxed">
                                        Tentang Pembinaan dan Pengawasan Penyelenggaraan Pemerintahan Daerah yang melandasi fungsi audit, reviu, evaluasi, dan pemantauan oleh Inspektorat.
                                    </p>
                                </div>
                                <div className="space-y-3 pt-3 md:pt-0">
                                    <p className="font-semibold text-slate-800">4. Peraturan Bupati Trenggalek tentang Penanganan Pengaduan</p>
                                    <p className="leading-relaxed">
                                        Peraturan daerah operasional yang menetapkan alur, tenggat waktu (SLA), dan mekanisme tindak lanjut atas pengaduan di unit kerja Pemkab Trenggalek.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Privacy Commitment */}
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
                </section>
            </main>

            {/* Footer */}
            <footer className="py-6 w-full shrink-0 border-t bg-white">
                <div className="container px-4 md:px-6 mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
                    <p className="text-xs text-slate-500">© 2026 Inspektorat Kabupaten Trenggalek. Seluruh hak cipta dilindungi.</p>
                    <p className="text-xs text-slate-400">Sistem Informasi Pengaduan Terpadu (SIPADU)</p>
                </div>
            </footer>
        </div>
    );
}
