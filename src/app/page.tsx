import Link from "next/link";
import { Shield, FileText, Search, BarChart3, MessageSquare, ArrowRight, ClipboardSignature, KeyRound, MessagesSquare, CheckSquare } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <header className="px-4 lg:px-6 h-16 flex items-center border-b bg-white sticky top-0 z-50">
        <Link className="flex items-center justify-center" href="/">
          <Shield className="h-6 w-6 text-primary" />
          <span className="ml-2 text-xl font-bold tracking-tighter text-primary">SIPADU</span>
        </Link>
        <nav className="ml-auto flex gap-4 sm:gap-6">
          <Link className="text-sm font-medium hover:underline underline-offset-4" href="/auth/login">
            Login
          </Link>
          <Link className="text-sm font-medium hover:underline underline-offset-4" href="/about">
            Tentang
          </Link>
        </nav>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="w-full py-12 md:py-24 lg:py-32 xl:py-48 bg-slate-50">
          <div className="container px-4 md:px-6 mx-auto">
            <div className="flex flex-col items-center space-y-4 text-center">
              <div className="space-y-2">
                <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl lg:text-6xl/none text-slate-900">
                  Layanan Pengaduan & <span className="text-primary">Whistleblowing</span> Terpadu
                </h1>
                <p className="mx-auto max-w-[700px] text-slate-500 md:text-xl">
                  Inspektorat Kabupaten Trenggalek hadir untuk melayani pengaduan Anda secara profesional, aman, dan transparan.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
                <Link
                  href="/laporan/baru"
                  className="inline-flex h-11 items-center justify-center rounded-md bg-primary px-8 py-2 text-sm font-medium text-white shadow transition-colors hover:bg-primary/90"
                >
                  Buat Laporan <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
                <Link
                  href="/laporan/cek"
                  className="inline-flex h-11 items-center justify-center rounded-md border border-slate-200 bg-white px-8 py-2 text-sm font-medium shadow-sm transition-colors hover:bg-slate-100 hover:text-slate-900"
                >
                  Cek Status Laporan
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Categories Section */}
        <section className="w-full py-12 md:py-24 lg:py-32 bg-white">
          <div className="container px-4 md:px-6 mx-auto">
            <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
              <div className="flex flex-col items-center space-y-4 text-center p-6 border rounded-xl hover:shadow-lg transition-shadow">
                <div className="p-3 bg-red-100 rounded-full">
                  <MessageSquare className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-bold">Pengaduan Pelayanan</h3>
                <p className="text-slate-500">
                  Keluhan terkait kualitas, keterlambatan, atau biaya tidak resmi pada layanan publik.
                </p>
              </div>
              <div className="flex flex-col items-center space-y-4 text-center p-6 border rounded-xl hover:shadow-lg transition-shadow">
                <div className="p-3 bg-yellow-100 rounded-full">
                  <Shield className="h-8 w-8 text-secondary" />
                </div>
                <h3 className="text-xl font-bold">Whistleblowing (WBS)</h3>
                <p className="text-slate-500">
                  Laporan dugaan korupsi, suap, gratifikasi, atau penyimpangan anggaran.
                </p>
              </div>
              <div className="flex flex-col items-center space-y-4 text-center p-6 border rounded-xl hover:shadow-lg transition-shadow">
                <div className="p-3 bg-blue-100 rounded-full">
                  <FileText className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="text-xl font-bold">Pelanggaran ASN</h3>
                <p className="text-slate-500">
                  Laporan pelanggaran disiplin, kode etik, atau penyalahgunaan wewenang oleh ASN.
                </p>
              </div>
            </div>
          </div>
        </section>
        {/* Panduan Alur Pengaduan Section */}
        <section className="w-full py-16 bg-slate-50 border-t border-b animate-in fade-in duration-500">
          <div className="container px-4 md:px-6 mx-auto max-w-5xl">
            <div className="text-center space-y-3 mb-12">
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl text-slate-900">
                Panduan Alur Pengaduan
              </h2>
              <p className="mx-auto max-w-2xl text-sm text-slate-500">
                Bagaimana cara membuat aduan dan memantau penyelesaiannya di SIPADU? Ikuti 4 langkah mudah berikut:
              </p>
            </div>
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between relative hover:translate-y-[-4px] transition-transform duration-300">
                <div className="space-y-3">
                  <div className="absolute top-4 right-4 text-xs font-black text-primary/10 select-none text-4xl">01</div>
                  <div className="p-2.5 bg-red-50 text-primary rounded-lg w-fit">
                    <ClipboardSignature className="h-5 w-5" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-950">1. Tulis Laporan</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Isi formulir pengaduan (Umum, WBS, atau ASN) secara detail serta lampirkan file bukti pendukung.
                  </p>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between relative hover:translate-y-[-4px] transition-transform duration-300">
                <div className="space-y-3">
                  <div className="absolute top-4 right-4 text-xs font-black text-primary/10 select-none text-4xl">02</div>
                  <div className="p-2.5 bg-red-50 text-primary rounded-lg w-fit">
                    <KeyRound className="h-5 w-5" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-950">2. Simpan Kode & Token</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Setelah dikirim, simpan Kode Laporan dan Token Pelacakan unik Anda secara rahasia untuk memantau status.
                  </p>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between relative hover:translate-y-[-4px] transition-transform duration-300">
                <div className="space-y-3">
                  <div className="absolute top-4 right-4 text-xs font-black text-primary/10 select-none text-4xl">03</div>
                  <div className="p-2.5 bg-red-50 text-primary rounded-lg w-fit">
                    <MessagesSquare className="h-5 w-5" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-950">3. Diskusi & Pantau</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Pantau alur verifikasi petugas Inspektorat dan diskusikan pengaduan Anda via chat dua arah secara anonim.
                  </p>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between relative hover:translate-y-[-4px] transition-transform duration-300">
                <div className="space-y-3">
                  <div className="absolute top-4 right-4 text-xs font-black text-primary/10 select-none text-4xl">04</div>
                  <div className="p-2.5 bg-red-50 text-primary rounded-lg w-fit">
                    <CheckSquare className="h-5 w-5" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-950">4. Selesai & Unduh BAP</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Laporan selesai ditindaklanjuti secara objektif dan Anda dapat mengunduh Berita Acara Pemeriksaan (BAP) resmi.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="flex flex-col gap-2 sm:flex-row py-6 w-full shrink-0 items-center px-4 md:px-6 border-t bg-slate-50">
        <p className="text-xs text-slate-500">© {new Date().getFullYear()} Inspektorat Kabupaten Trenggalek. Seluruh hak cipta dilindungi.</p>
        <nav className="sm:ml-auto flex gap-4 sm:gap-6">
          <Link className="text-xs hover:underline underline-offset-4" href="/privasi">
            Kebijakan Privasi
          </Link>
          <Link className="text-xs hover:underline underline-offset-4" href="#">
            Syarat & Ketentuan
          </Link>
        </nav>
      </footer>
    </div>
  );
}
