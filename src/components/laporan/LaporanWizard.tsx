"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
    Shield, CheckCircle2, ChevronRight, ChevronLeft, AlertCircle,
    FileCheck,
} from "lucide-react";
import { createLaporan, getOPDs } from "@/lib/actions/laporan";
import { LaporanFormData } from "@/types/laporan";
import { toast } from "sonner";
import FileUpload from "@/components/FileUpload";

export default function LaporanWizard() {
    const router = useRouter();
    const [step, setStep] = useState(1);
    const [opds, setOpds] = useState<any[]>([]);
    const [formData, setFormData] = useState<Partial<LaporanFormData>>({
        jenis: "pengaduan",
        is_anonim: false,
        tanggal_kejadian: new Date().toISOString().split("T")[0],
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [resultKode, setResultKode] = useState<string | null>(null);
    const [lampiran, setLampiran] = useState<any[]>([]);

    useEffect(() => {
        getOPDs().then(setOpds);
    }, []);

    const nextStep = () => setStep((s) => Math.min(s + 1, 4));
    const prevStep = () => setStep((s) => Math.max(s - 1, 1));

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSelectChange = (name: string, value: string) => {
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async () => {
        setIsSubmitting(true);
        try {
            // Basic validation before submission
            if (!formData.judul || !formData.uraian || !formData.opd_id || !formData.no_hp_pelapor || !formData.nama_pelapor) {
                toast.error("Harap isi semua field yang wajib");
                setIsSubmitting(false);
                return;
            }

            const res = await createLaporan(formData as LaporanFormData, lampiran);
            if (res.success) {
                setResultKode(res.kode);
                setStep(5); // Success step
            }
        } catch (error) {
            console.error(error);
            toast.error("Terjadi kesalahan saat mengirim laporan");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (step === 5) {
        return (
            <Card className="max-w-2xl mx-auto border-green-200 bg-green-50/30">
                <CardHeader className="text-center">
                    <div className="mx-auto bg-green-100 p-3 rounded-full w-fit mb-4">
                        <CheckCircle2 className="h-12 w-12 text-green-600" />
                    </div>
                    <CardTitle className="text-2xl text-green-800">Laporan Berhasil Terkirim!</CardTitle>
                    <CardDescription>Laporan Anda telah kami terima dan akan segera diverifikasi oleh petugas.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="bg-white p-6 rounded-lg border border-green-100 text-center space-y-2">
                        <p className="text-sm text-slate-500 uppercase tracking-wider font-semibold">Kode Laporan Anda</p>
                        <p className="text-4xl font-mono font-bold text-primary">{resultKode}</p>
                        <p className="text-xs text-slate-400">Simpan kode ini untuk melacak status laporan Anda.</p>
                    </div>
                    <div className="text-sm text-slate-600 border-t border-green-100 pt-4">
                        <p><strong>Apa selanjutnya?</strong></p>
                        <ol className="list-decimal ml-4 mt-2 space-y-1">
                            <li>Pesan konfirmasi akan dikirim ke WhatsApp Anda.</li>
                            <li>Petugas akan melakukan verifikasi dalam waktu 2x24 jam.</li>
                            <li>Anda dapat memantau progres melalui menu "Cek Status".</li>
                        </ol>
                    </div>
                </CardContent>
                <CardFooter className="flex justify-center gap-4">
                    <Button onClick={() => router.push("/")} variant="outline">Kembali ke Beranda</Button>
                    <Button onClick={() => router.push("/laporan/cek")}>Cek Status Sekarang</Button>
                </CardFooter>
            </Card>
        );
    }

    return (
        <div className="max-w-3xl mx-auto py-8 px-4">
            {/* Step Indicator */}
            <div className="mb-8 flex justify-between items-center px-4 relative">
                <div className="absolute top-1/2 left-0 w-full h-0.5 bg-slate-100 -translate-y-1/2 -z-10" />
                {[1, 2, 3, 4].map((s) => (
                    <div
                        key={s}
                        className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all ${step === s ? "bg-primary text-white scale-110 shadow-lg" :
                            step > s ? "bg-green-500 text-white" : "bg-white border-2 border-slate-200 text-slate-400"
                            }`}
                    >
                        {step > s ? <CheckCircle2 className="h-5 w-5" /> : s}
                    </div>
                ))}
            </div>

            <Card className="border-t-4 border-t-primary shadow-xl">
                <CardHeader>
                    <div className="flex justify-between items-start">
                        <div>
                            <CardTitle className="text-2xl">
                                {step === 1 && "Pilih Jenis Laporan"}
                                {step === 2 && "Detail Kejadian"}
                                {step === 3 && "Identitas Pelapor"}
                                {step === 4 && "Konfirmasi Laporan"}
                            </CardTitle>
                            <CardDescription>
                                {step === 1 && "Tentukan kategori laporan yang ingin Anda ajukan."}
                                {step === 2 && "Berikan informasi lengkap mengenai kejadian yang dilaporkan."}
                                {step === 3 && "Informasi ini membantu kami melakukan tindak lanjut."}
                                {step === 4 && "Tinjau kembali laporan Anda sebelum dikirim."}
                            </CardDescription>
                        </div>
                        <Shield className="h-8 w-8 text-primary/20" />
                    </div>
                </CardHeader>
                <CardContent className="space-y-6">
                    {step === 1 && (
                        <div className="grid gap-4">
                            <div
                                onClick={() => handleSelectChange("jenis", "pengaduan")}
                                className={`p-4 border-2 rounded-xl cursor-pointer transition-all hover:border-primary/50 ${formData.jenis === "pengaduan" ? "border-primary bg-primary/5" : ""}`}
                            >
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-red-100 rounded-lg"><Shield className="h-5 w-5 text-primary" /></div>
                                    <div>
                                        <p className="font-bold">Pengaduan Pelayanan Publik</p>
                                        <p className="text-sm text-slate-500">Kualitas layanan, pungli, atau keterlambatan pelayanan.</p>
                                    </div>
                                </div>
                            </div>
                            <div
                                onClick={() => handleSelectChange("jenis", "wbs")}
                                className={`p-4 border-2 rounded-xl cursor-pointer transition-all hover:border-primary/50 ${formData.jenis === "wbs" ? "border-primary bg-primary/5" : ""}`}
                            >
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-yellow-100 rounded-lg"><Shield className="h-5 w-5 text-secondary" /></div>
                                    <div>
                                        <p className="font-bold">Whistleblowing System (WBS)</p>
                                        <p className="text-sm text-slate-500">Dugaan korupsi, gratifikasi, atau penyimpangan anggaran.</p>
                                    </div>
                                </div>
                            </div>
                            <div
                                onClick={() => handleSelectChange("jenis", "asn")}
                                className={`p-4 border-2 rounded-xl cursor-pointer transition-all hover:border-primary/50 ${formData.jenis === "asn" ? "border-primary bg-primary/5" : ""}`}
                            >
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-blue-100 rounded-lg"><Shield className="h-5 w-5 text-blue-600" /></div>
                                    <div>
                                        <p className="font-bold">Pelanggaran Disiplin ASN</p>
                                        <p className="text-sm text-slate-500">Tindakan tidak etis atau pelanggaran disiplin oleh pegawai.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="judul">Judul Laporan*</Label>
                                <Input id="judul" name="judul" value={formData.judul || ""} onChange={handleInputChange} placeholder="Contoh: Pungutan liar di Kantor Desa X" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="opd_id">Instansi / OPD Terkait*</Label>
                                <Select value={formData.opd_id} onValueChange={(v) => handleSelectChange("opd_id", v)}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Pilih Instansi" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {opds.map((o) => (
                                            <SelectItem key={o.id} value={o.id.toString()}>{o.nama}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Conditional Input for Kecamatan/Puskesmas/Lainnya */}
                            {["25", "26", "28"].includes(formData.opd_id || "") && (
                                <div className="space-y-2 p-4 bg-primary/5 rounded-lg border border-primary/10 animate-in fade-in slide-in-from-top-2">
                                    <Label htmlFor="opd_spesifik">
                                        {formData.opd_id === "25" && "Nama Puskesmas*"}
                                        {formData.opd_id === "26" && "Nama Kecamatan / Desa / Kelurahan*"}
                                        {formData.opd_id === "28" && "Instansi / Unit Kerja*"}
                                    </Label>
                                    <Input
                                        id="opd_spesifik"
                                        name="opd_spesifik"
                                        value={formData.opd_spesifik || ""}
                                        onChange={handleInputChange}
                                        placeholder="Ketik detail lokasi atau instansi di sini..."
                                        className="bg-white"
                                    />
                                    <p className="text-[10px] text-slate-500 italic">Karena anda memilih kategori umum, harap jelaskan lokasi/unit kerja secara spesifik.</p>
                                </div>
                            )}

                            <div className="space-y-2">
                                <Label htmlFor="tanggal_kejadian">Tanggal Kejadian*</Label>
                                <Input type="date" id="tanggal_kejadian" name="tanggal_kejadian" value={formData.tanggal_kejadian} onChange={handleInputChange} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="uraian">Uraian Laporan (Min. 50 Karakter)*</Label>
                                <Textarea id="uraian" name="uraian" rows={5} value={formData.uraian || ""} onChange={handleInputChange} placeholder="Ceritakan detail kejadian secara kronologis..." />
                                <p className="text-xs text-slate-400">Karakter saat ini: {formData.uraian?.length || 0}</p>
                            </div>

                            <div className="pt-4 border-t">
                                <Label className="text-sm font-bold mb-3 block">Unggah Bukti Pendukung (Opsional)</Label>
                                <FileUpload
                                    value={lampiran}
                                    onUploadComplete={setLampiran}
                                />
                                <p className="text-[10px] text-slate-400 italic mt-2">Lampirkan foto kejadian, tangkapan layar, atau dokumen PDF yang relevan.</p>
                            </div>
                        </div>
                    )}

                    {step === 3 && (
                        <div className="space-y-4">
                            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200">
                                <div className="space-y-1">
                                    <Label>Mode Anonim</Label>
                                    <p className="text-xs text-slate-500">Identitas Anda tetap kami catat, namun akan ditampilkan sebagai "ANONIM" pada publik maupun pengelola.</p>
                                </div>
                                <input
                                    type="checkbox"
                                    className="h-6 w-6 accent-primary"
                                    checked={formData.is_anonim}
                                    onChange={(e) => setFormData(prev => ({ ...prev, is_anonim: e.target.checked }))}
                                />
                            </div>

                            <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                                <Label htmlFor="nama_pelapor">Nama Lengkap*</Label>
                                <Input id="nama_pelapor" name="nama_pelapor" value={formData.nama_pelapor || ""} onChange={handleInputChange} placeholder="Masukkan nama sesuai KTP" />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="no_hp_pelapor">Nomor WhatsApp Aktif*</Label>
                                <div className="flex gap-2">
                                    <div className="flex items-center justify-center bg-slate-100 px-3 border rounded-md text-sm font-medium">+62</div>
                                    <Input id="no_hp_pelapor" name="no_hp_pelapor" value={formData.no_hp_pelapor || ""} onChange={handleInputChange} placeholder="812xxxxxx" />
                                </div>
                                <p className="text-xs text-amber-600 font-medium italic">Wajib diisi untuk konfirmasi dan update status laporan.</p>
                            </div>
                        </div>
                    )}

                    {step === 4 && (
                        <div className="space-y-6">
                            <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-3">
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-slate-500">Jenis Laporan:</span>
                                    <span className="font-bold uppercase text-primary">{formData.jenis}</span>
                                </div>
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-slate-500">Instansi:</span>
                                    <div className="text-right">
                                        <p className="font-bold">{opds.find(o => o.id.toString() === formData.opd_id)?.nama}</p>
                                        {formData.opd_spesifik && (
                                            <p className="text-xs text-slate-500 font-medium italic">{formData.opd_spesifik}</p>
                                        )}
                                    </div>
                                </div>
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-slate-500">Identitas:</span>
                                    <span className="font-bold">{formData.is_anonim ? `ANONIM (${formData.nama_pelapor})` : formData.nama_pelapor}</span>
                                </div>
                            </div>
                            <div className="space-y-2 text-center p-3 border border-amber-100 bg-amber-50/50 rounded-lg">
                                <p className="text-xs text-amber-700">
                                    {formData.is_anonim
                                        ? "Catatan: Meskipun anda menggunakan Mode Anonim, nama anda tetap tersimpan secara internal untuk keperluan verifikasi namun TIDAK AKAN ditampilkan di daftar laporan publik maupun admin."
                                        : "Informasi identitas anda akan digunakan oleh petugas untuk menindaklanjuti laporan ini."
                                    }
                                </p>
                            </div>
                        </div>
                    )}
                </CardContent>
                <CardFooter className="flex justify-between border-t pt-6 bg-slate-50/50">
                    <Button variant="outline" onClick={prevStep} disabled={step === 1 || isSubmitting}>
                        <ChevronLeft className="mr-2 h-4 w-4" /> Kembali
                    </Button>
                    {step < 4 ? (
                        <Button onClick={nextStep} disabled={
                            (step === 2 && (
                                !formData.judul ||
                                !formData.uraian ||
                                !formData.opd_id ||
                                (["25", "26", "28"].includes(formData.opd_id || "") && !formData.opd_spesifik) ||
                                (formData.uraian?.length || 0) < 50
                            )) ||
                            (step === 3 && (!formData.no_hp_pelapor || !formData.nama_pelapor))
                        }>
                            Lanjut <ChevronRight className="ml-2 h-4 w-4" />
                        </Button>
                    ) : (
                        <Button onClick={handleSubmit} disabled={isSubmitting} className="bg-green-600 hover:bg-green-700">
                            {isSubmitting ? "Mengirim..." : "Kirim Laporan"}
                        </Button>
                    )}
                </CardFooter>
            </Card>
        </div>
    );
}
