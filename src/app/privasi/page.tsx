import Link from "next/link";
import { Shield, Lock, EyeOff, FileCheck, ArrowLeft } from "lucide-react";

export const metadata = {
  title: "Kebijakan Privasi & Perlindungan Pelapor - SIPADU",
  description: "Kebijakan privasi, kerahasiaan data, dan perlindungan pelapor SIPADU Inspektorat Kabupaten Trenggalek.",
};

export default function PrivasiPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="px-4 lg:px-6 h-16 flex items-center border-b bg-white sticky top-0 z-50">
        <Link className="flex items-center justify-center" href="/">
          <Shield className="h-6 w-6 text-primary" />
          <span className="ml-2 text-xl font-bold tracking-tighter text-primary">SIPADU</span>
        </Link>
        <nav className="ml-auto flex gap-4 sm:gap-6">
          <Link className="text-sm font-medium hover:underline underline-offset-4" href="/laporan/baru">
            Buat Laporan
          </Link>
          <Link className="text-sm font-medium hover:underline underline-offset-4" href="/laporan/cek">
            Cek Status
          </Link>
        </nav>
      </header>

      <main className="flex-1 container mx-auto px-4 py-12 max-w-4xl space-y-8">
        <Link href="/" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
          <ArrowLeft className="h-4 w-4" /> Kembali ke Beranda
        </Link>

        <div className="space-y-3">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Kebijakan Privasi &amp; Perlindungan Pelapor
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Inspektorat Kabupaten Trenggalek berkomitmen menjaga kerahasiaan identitas, isi laporan, dan lampiran bukti yang disampaikan melalui Sistem Informasi Pengaduan &amp; Whistleblowing Terpadu (SIPADU).
          </p>
        </div>

        <div className="grid gap-6">
          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-2 shadow-xs">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <EyeOff className="h-5 w-5 text-primary" /> 1. Kerahasiaan Identitas &amp; Mode Anonim
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Pelapor dapat memilih mode anonim saat mengirim pengaduan. Dalam mode anonim, nama pelapor tidak ditampilkan pada laporan maupun hasil ekspor data.
            </p>
          </section>

          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-2 shadow-xs">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Lock className="h-5 w-5 text-primary" /> 2. Perlindungan Data &amp; Akses Lampiran
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Nomor kontak pelapor disimpan dalam bentuk terenkripsi di basis data. Akses terhadap halaman pelacakan, percakapan dua arah, dan lampiran bukti dibatasi menggunakan token pelacakan unik atau akun petugas yang berwenang sesuai instansi terkait.
            </p>
          </section>

          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-2 shadow-xs">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <FileCheck className="h-5 w-5 text-primary" /> 3. Penggunaan Data &amp; Jejak Audit
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Data yang Anda kirimkan hanya digunakan untuk keperluan verifikasi, klarifikasi, dan tindak lanjut pengaduan sesuai kewenangan Inspektorat Kabupaten Trenggalek. Aktivitas penting pada sistem dicatat dalam audit log internal guna mendukung akuntabilitas dan pengawasan.
            </p>
          </section>
        </div>

        <p className="text-xs text-slate-500">
          Terakhir diperbarui: {new Date().getFullYear()}. Jangan membagikan kode laporan maupun tautan pelacakan Anda kepada pihak lain.
        </p>
      </main>
    </div>
  );
}
