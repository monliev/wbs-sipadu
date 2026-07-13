"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Shield, Search, Clock, CheckCircle2, AlertCircle, MessageSquare } from "lucide-react";
import { getLaporanByKode } from "@/lib/actions/tracking";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import { toast } from "sonner";

export default function LaporanTracking() {
    const router = useRouter();
    const [kode, setKode] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!kode) return;

        setLoading(true);
        setError("");
        try {
            const res = await getLaporanByKode(kode.toUpperCase());
            if (res) {
                router.push(`/laporan/cek?kode=${kode.toUpperCase()}`);
            } else {
                setError("Laporan dengan kode tersebut tidak ditemukan.");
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
                    <CardDescription>Masukkan kode laporan Anda (Format: TRG-YYYY-XXXX) untuk melihat progres penanganan.</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
                        <div className="flex-1 space-y-2">
                            <Label htmlFor="kode">Kode Laporan</Label>
                            <Input
                                id="kode"
                                placeholder="TRG-2024-0001"
                                value={kode}
                                onChange={(e) => setKode(e.target.value)}
                                className="font-mono uppercase h-12 text-lg"
                            />
                        </div>
                        <div className="flex items-end">
                            <Button type="submit" className="h-12 px-8 w-full md:w-auto" disabled={loading}>
                                {loading ? "Mencari..." : "Cari Laporan"} <Search className="ml-2 h-4 w-4" />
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
