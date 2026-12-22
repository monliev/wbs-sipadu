"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Shield, Search, Clock, CheckCircle2, AlertCircle, MessageSquare } from "lucide-react";
import { verifyTrackingAccess } from "@/lib/actions/tracking";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import { toast } from "sonner";

export default function LaporanTracking() {
    const router = useRouter();
    const [kode, setKode] = useState("");
    const [noHp, setNoHp] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!kode || !noHp) {
            setError("Kode laporan dan Nomor WhatsApp wajib diisi.");
            return;
        }

        setLoading(true);
        setError("");
        try {
            const res = await verifyTrackingAccess(kode.toUpperCase().trim(), noHp.trim());
            if (res.success && res.token) {
                router.push(`/laporan/cek?kode=${kode.toUpperCase().trim()}&token=${res.token}`);
            } else {
                setError(res.error || "Akses pelacakan ditolak.");
            }
        } catch (err) {
            setError("Terjadi kesalahan saat mencari laporan.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto py-8">
            <Card className="mb-8 border-t-4 border-t-primary shadow-lg">
                <CardHeader>
                    <CardTitle>Lacak Status Laporan</CardTitle>
                    <CardDescription>Masukkan kode laporan Anda dan nomor WhatsApp yang terdaftar untuk melihat progres penanganan secara aman.</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSearch} className="space-y-4">
                        <div className="grid md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="kode">Kode Laporan</Label>
                                <Input
                                    id="kode"
                                    placeholder={`TRG-${new Date().getFullYear()}-0001`}
                                    value={kode}
                                    onChange={(e) => setKode(e.target.value)}
                                    className="font-mono uppercase h-12 text-lg"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="noHp">Nomor WhatsApp Pelapor</Label>
                                <div className="flex">
                                    <div className="flex items-center justify-center bg-slate-100 px-3 border rounded-l-md text-sm font-medium border-r-0 border-slate-200">+62</div>
                                    <Input
                                        id="noHp"
                                        placeholder="8123456789"
                                        value={noHp}
                                        onChange={(e) => setNoHp(e.target.value)}
                                        className="h-12 text-lg rounded-l-none"
                                    />
                                </div>
                                <p className="text-[11px] text-slate-500">Boleh mengetik format 812... maupun 0812...</p>
                            </div>
                        </div>
                        <div className="flex justify-end mt-4">
                            <Button type="submit" className="h-12 px-8 w-full md:w-auto" disabled={loading}>
                                {loading ? "Memverifikasi..." : "Cari Laporan"} <Search className="ml-2 h-4 w-4" />
                            </Button>
                        </div>
                    </form>
                    {error && (
                        <div className="mt-6 p-4 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive text-sm flex items-center gap-2">
                            <AlertCircle className="h-4 w-4" /> {error}
                        </div>
                    )}
                </CardContent>
            </Card>


            <div className="grid md:grid-cols-2 gap-8 mt-12">
                <div className="space-y-4">
                    <h3 className="text-lg font-bold">Panduan Pelacakan</h3>
                    <div className="space-y-4">
                        <div className="flex gap-4">
                            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-primary font-bold">1</div>
                            <p className="text-sm text-slate-600">Gunakan kode unik yang Anda dapatkan setelah berhasil mengirimkan laporan.</p>
                        </div>
                        <div className="flex gap-4">
                            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-primary font-bold">2</div>
                            <p className="text-sm text-slate-600">Pastikan format penulisan benar, termasuk tanda strip (-).</p>
                        </div>
                        <div className="flex gap-4">
                            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-primary font-bold">3</div>
                            <p className="text-sm text-slate-600">Jika mengalami kendala, hubungi Inspektorat via WhatsApp resmi.</p>
                        </div>
                    </div>
                </div>
                <div className="bg-primary/5 p-6 rounded-2xl border border-primary/10">
                    <h3 className="text-lg font-bold mb-2">Penting!</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                        Demi menjaga kerahasiaan, jangan berikan kode laporan Anda kepada siapapun. Kode ini adalah satu-satunya akses bagi Anda untuk berkomunikasi dengan petugas secara anonim.
                    </p>
                </div>
            </div>
        </div>
    );
}
