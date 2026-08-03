"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { updatePengaturan } from "@/lib/actions/admin-detail";
import { Settings, ShieldCheck, Key, Eye, EyeOff } from "lucide-react";

export default function PengaturanForm({ initialData }: { initialData: any }) {
    const [siteKey, setSiteKey] = useState(initialData?.recaptcha_site_key || "");
    const [secretKey, setSecretKey] = useState(initialData?.recaptcha_secret_key || "");
    const [isActive, setIsActive] = useState(initialData?.is_recaptcha_active || false);
    const [allowHardDelete, setAllowHardDelete] = useState(initialData?.allow_hard_delete ?? true);
    
    const [showSecret, setShowSecret] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (isActive && (!siteKey || !secretKey)) {
            toast.error("Site Key dan Secret Key wajib diisi jika reCAPTCHA diaktifkan.");
            return;
        }

        setIsSaving(true);
        try {
            await updatePengaturan({
                recaptcha_site_key: siteKey.trim(),
                recaptcha_secret_key: secretKey.trim(),
                is_recaptcha_active: isActive,
                allow_hard_delete: allowHardDelete
            });
            toast.success("Konfigurasi pengaturan sistem berhasil disimpan!");
        } catch (error: any) {
            toast.error(error.message || "Gagal menyimpan konfigurasi.");
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6 max-w-3xl">
            {/* Card Mode Hapus Laporan (Dev vs Prod) */}
            <Card className="border-amber-200 shadow-sm bg-amber-50/10">
                <CardHeader className="bg-amber-50/40 pb-4">
                    <CardTitle className="text-lg font-bold flex items-center gap-2 text-amber-900">
                        <Settings className="h-5 w-5 text-amber-600" /> Mode Penghapusan Laporan (Pengujian vs Operasional)
                    </CardTitle>
                    <CardDescription>
                        Atur perilaku eksekusi tombol Hapus Laporan untuk pengetesan (Development) atau penggunaan nyata (Production).
                    </CardDescription>
                </CardHeader>
                <CardContent className="pt-6 space-y-4">
                    <div className="flex items-center justify-between p-4 bg-white rounded-xl border border-amber-200 shadow-xs">
                        <div className="space-y-1 pr-4">
                            <div className="flex items-center gap-2">
                                <Label className="text-sm font-bold text-slate-800">Mode Hard Delete (Development / Testing)</Label>
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase border ${
                                    allowHardDelete ? 'bg-red-50 text-red-700 border-red-200' : 'bg-blue-50 text-blue-700 border-blue-200'
                                }`}>
                                    {allowHardDelete ? 'HARD DELETE AKTIF' : 'SOFT DELETE (PROD)'}
                                </span>
                            </div>
                            <p className="text-xs text-slate-500 leading-relaxed">
                                {allowHardDelete ? (
                                    <strong className="text-red-600">AKTIF (Mode Testing):</strong>
                                ) : (
                                    <strong className="text-blue-600">NONAKTIF (Mode Production):</strong>
                                )}
                                {' '}
                                {allowHardDelete 
                                    ? "Laporan dummy akan dihapus permanen dan bersih dari database beserta lampirannya."
                                    : "Laporan yang dihapus tidak dihilangkan dari database, melainkan disembunyikan/diarsip ke menu 'Terhapus'."
                                }
                            </p>
                        </div>
                        <input
                            type="checkbox"
                            className="h-6 w-6 accent-amber-600 cursor-pointer shrink-0"
                            checked={allowHardDelete}
                            onChange={(e) => setAllowHardDelete(e.target.checked)}
                            disabled={isSaving}
                        />
                    </div>
                </CardContent>
            </Card>

            <Card className="border-slate-100 shadow-sm">
                <CardHeader className="bg-slate-50/50 pb-4">
                    <CardTitle className="text-lg font-bold flex items-center gap-2 text-slate-800">
                        <ShieldCheck className="h-5 w-5 text-primary" /> Google reCAPTCHA v2
                    </CardTitle>
                    <CardDescription>
                        Integrasikan Google reCAPTCHA v2 (Checkbox) di form login untuk menangkal bot, spam, dan serangan brute force login.
                    </CardDescription>
                </CardHeader>
                <CardContent className="pt-6 space-y-5">
                    {/* Toggle Switch Aktif/Nonaktif */}
                    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200">
                        <div className="space-y-0.5">
                            <Label className="text-sm font-bold text-slate-800">Status Integrasi reCAPTCHA</Label>
                            <p className="text-xs text-slate-500">Aktifkan untuk mewajibkan verifikasi reCAPTCHA sebelum pengguna internal login.</p>
                        </div>
                        <input
                            type="checkbox"
                            className="h-6 w-6 accent-primary cursor-pointer"
                            checked={isActive}
                            onChange={(e) => setIsActive(e.target.checked)}
                            disabled={isSaving}
                        />
                    </div>

                    {/* Site Key Input */}
                    <div className="space-y-2">
                        <Label htmlFor="site-key" className="flex items-center gap-1">
                            <Key className="h-4 w-4 text-slate-400" /> Google reCAPTCHA Site Key
                        </Label>
                        <Input
                            id="site-key"
                            placeholder="Masukkan Google reCAPTCHA v2 Site Key"
                            value={siteKey}
                            onChange={(e) => setSiteKey(e.target.value)}
                            disabled={isSaving}
                            className="bg-slate-50 focus:bg-white border-slate-200 shadow-none"
                        />
                        <p className="text-[10px] text-slate-400">
                            *Site Key ini akan dibaca secara publik oleh browser untuk me-render widget reCAPTCHA.
                        </p>
                    </div>

                    {/* Secret Key Input */}
                    <div className="space-y-2">
                        <Label htmlFor="secret-key" className="flex items-center gap-1">
                            <Key className="h-4 w-4 text-slate-400" /> Google reCAPTCHA Secret Key
                        </Label>
                        <div className="relative">
                            <Input
                                id="secret-key"
                                type={showSecret ? "text" : "password"}
                                placeholder="Masukkan Google reCAPTCHA v2 Secret Key"
                                value={secretKey}
                                onChange={(e) => setSecretKey(e.target.value)}
                                disabled={isSaving}
                                className="bg-slate-50 focus:bg-white border-slate-200 pr-10 shadow-none"
                            />
                            <button
                                type="button"
                                onClick={() => setShowSecret(!showSecret)}
                                className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                            >
                                {showSecret ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </button>
                        </div>
                        <p className="text-[10px] text-slate-400">
                            *Secret Key dijaga ketat di sisi server Next.js untuk memverifikasi token ke API Google.
                        </p>
                    </div>
                </CardContent>
            </Card>

            <div className="flex justify-end gap-3">
                <Button type="submit" disabled={isSaving} className="font-bold">
                    {isSaving ? "Menyimpan..." : "Simpan Konfigurasi"}
                </Button>
            </div>
        </form>
    );
}

