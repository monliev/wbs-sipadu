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
    const [showDevOptions, setShowDevOptions] = useState(false);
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
            {/* Utama: Integrasi Google reCAPTCHA v2 */}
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

            {/* Subtle Collapsible Dev Options */}
            <div className="pt-1">
                <button
                    type="button"
                    onClick={() => setShowDevOptions(!showDevOptions)}
                    className="text-xs font-medium text-slate-400 hover:text-slate-600 flex items-center gap-1.5 transition-colors cursor-pointer border-none bg-transparent p-0"
                >
                    <Settings className="h-3.5 w-3.5" />
                    {showDevOptions ? "Sembunyikan Pengaturan Lanjutan" : "Opsi Lanjutan Pemeliharaan Data"}
                </button>

                {showDevOptions && (
                    <Card className="border-slate-200 bg-slate-50/50 shadow-none mt-3 animate-in fade-in duration-300">
                        <CardContent className="pt-4 pb-4">
                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5 pr-4">
                                    <Label className="text-xs font-bold text-slate-700">Mode Hard Delete (Pengetesan / Development)</Label>
                                    <p className="text-[11px] text-slate-500">
                                        {allowHardDelete
                                            ? "Aktif: Laporan dummy akan dihapus permanen dari database."
                                            : "Nonaktif: Laporan yang dihapus akan disembunyikan ke menu 'Terhapus'."}
                                    </p>
                                </div>
                                <input
                                    type="checkbox"
                                    className="h-5 w-5 accent-slate-700 cursor-pointer shrink-0"
                                    checked={allowHardDelete}
                                    onChange={(e) => setAllowHardDelete(e.target.checked)}
                                    disabled={isSaving}
                                />
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>

            <div className="flex justify-end gap-3 pt-2">
                <Button type="submit" disabled={isSaving} className="font-bold">
                    {isSaving ? "Menyimpan..." : "Simpan Konfigurasi"}
                </Button>
            </div>
        </form>
    );
}


