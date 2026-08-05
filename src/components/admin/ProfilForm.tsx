"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { changeOwnPassword } from "@/lib/actions/users";
import { KeyRound, User, Mail, ShieldAlert } from "lucide-react";

export default function ProfilForm({ user }: { user: any }) {
    const [oldPassword, setOldPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [isSaving, setIsSaving] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!oldPassword || !newPassword || !confirmPassword) {
            toast.error("Semua field kata sandi wajib diisi.");
            return;
        }

        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z0-9]).{8,}$/;
        if (!passwordRegex.test(newPassword)) {
            toast.error("Kata sandi baru minimal 8 karakter, serta wajib mengandung minimal 1 huruf besar, 1 huruf kecil, 1 angka, dan 1 tanda baca.");
            return;
        }

        if (newPassword !== confirmPassword) {
            toast.error("Konfirmasi kata sandi baru tidak cocok.");
            return;
        }

        setIsSaving(true);
        try {
            await changeOwnPassword(oldPassword, newPassword);
            toast.success("Kata sandi Anda berhasil diperbarui!");
            setOldPassword("");
            setNewPassword("");
            setConfirmPassword("");
        } catch (error: any) {
            toast.error(error.message || "Gagal memperbarui kata sandi.");
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Informasi Detail Pengguna */}
            <Card className="md:col-span-1 border-slate-100 shadow-sm">
                <CardHeader className="bg-slate-50/50 pb-4">
                    <CardTitle className="text-lg font-bold flex items-center gap-2 text-slate-800">
                        <User className="h-5 w-5 text-primary" /> Profil Saya
                    </CardTitle>
                    <CardDescription>Informasi akun dinas Anda saat ini.</CardDescription>
                </CardHeader>
                <CardContent className="pt-6 space-y-4">
                    <div className="space-y-1">
                        <Label className="text-[10px] uppercase font-bold text-slate-400">Nama Lengkap</Label>
                        <p className="text-sm font-semibold text-slate-700">{user.nama}</p>
                    </div>
                    <div className="space-y-1">
                        <Label className="text-[10px] uppercase font-bold text-slate-400">Email Utama</Label>
                        <p className="text-sm font-semibold text-slate-700 flex items-center gap-1.5">
                            <Mail className="h-3.5 w-3.5 text-slate-400" /> {user.email}
                        </p>
                    </div>
                    <div className="space-y-1">
                        <Label className="text-[10px] uppercase font-bold text-slate-400">Hak Akses / Role</Label>
                        <p className="text-sm font-semibold text-slate-700">
                            <span className="px-2 py-0.5 rounded text-xs font-bold bg-primary/10 text-primary border border-primary/20 uppercase">
                                {user.role}
                            </span>
                        </p>
                    </div>
                    {user.opd && (
                        <div className="space-y-1">
                            <Label className="text-[10px] uppercase font-bold text-slate-400">OPD Dinas</Label>
                            <p className="text-sm font-semibold text-slate-700">{user.opd.nama}</p>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Form Ubah Password */}
            <Card className="md:col-span-2 border-slate-100 shadow-sm">
                <CardHeader className="pb-4">
                    <CardTitle className="text-lg font-bold flex items-center gap-2 text-slate-800">
                        <KeyRound className="h-5 w-5 text-indigo-600" /> Pengamanan Kata Sandi
                    </CardTitle>
                    <CardDescription>Ubah kata sandi secara mandiri demi keamanan akun.</CardDescription>
                </CardHeader>
                <CardContent className="pt-2">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="old-password">Kata Sandi Lama</Label>
                            <Input
                                id="old-password"
                                type="password"
                                placeholder="Masukkan kata sandi saat ini"
                                value={oldPassword}
                                onChange={(e) => setOldPassword(e.target.value)}
                                disabled={isSaving}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="new-password">Kata Sandi Baru</Label>
                            <Input
                                id="new-password"
                                type="password"
                                placeholder="Min. 8 karakter (huruf besar, kecil, angka, tanda baca)"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                disabled={isSaving}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="confirm-password">Konfirmasi Kata Sandi Baru</Label>
                            <Input
                                id="confirm-password"
                                type="password"
                                placeholder="Ulangi kata sandi baru Anda"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                disabled={isSaving}
                            />
                        </div>
                        <div className="pt-2">
                            <Button type="submit" className="w-full md:w-auto" disabled={isSaving}>
                                {isSaving ? "Memperbarui..." : "Perbarui Kata Sandi"}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
