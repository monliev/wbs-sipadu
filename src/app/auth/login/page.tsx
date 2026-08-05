"use client";

import { useState, useEffect } from "react";
import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Shield, Lock, Mail, Loader2, AlertCircle } from "lucide-react";
import Link from "next/link";

export default function LoginPage() {
    const router = useRouter();
    const { data: session, status } = useSession();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [inactivityNotice, setInactivityNotice] = useState(false);
    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });
    const [recaptchaConfig, setRecaptchaConfig] = useState<{ is_recaptcha_active: boolean; recaptcha_site_key: string | null }>({
        is_recaptcha_active: false,
        recaptcha_site_key: null
    });

    useEffect(() => {
        if (status === "authenticated") {
            router.push("/admin");
        }
    }, [status, router]);

    useEffect(() => {
        if (typeof window !== "undefined") {
            const params = new URLSearchParams(window.location.search);
            if (params.get("reason") === "inactivity") {
                setInactivityNotice(true);
            }
        }
    }, []);

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const { getPublicSettings } = await import("@/lib/actions/admin-detail");
                const settings = await getPublicSettings();
                setRecaptchaConfig(settings);
            } catch (error) {
                console.error("Gagal memuat konfigurasi login:", error);
            }
        };
        fetchSettings();
    }, []);

    useEffect(() => {
        if (recaptchaConfig.is_recaptcha_active && recaptchaConfig.recaptcha_site_key) {
            // Pastikan script Google reCAPTCHA sudah terpasang
            const scriptId = "recaptcha-script";
            if (!document.getElementById(scriptId)) {
                const script = document.createElement("script");
                script.id = scriptId;
                script.src = "https://www.google.com/recaptcha/api.js?render=explicit";
                script.async = true;
                script.defer = true;
                document.body.appendChild(script);
            }

            // Interval untuk me-render saat library grecaptcha siap dan container ter-mount
            const interval = setInterval(() => {
                if ((window as any).grecaptcha && (window as any).grecaptcha.render) {
                    const container = document.getElementById("recaptcha-container");
                    if (container && container.innerHTML === "") {
                        try {
                            (window as any).grecaptcha.render("recaptcha-container", {
                                sitekey: recaptchaConfig.recaptcha_site_key,
                            });
                            clearInterval(interval);
                        } catch (e) {
                            console.warn("reCAPTCHA render interval error:", e);
                        }
                    }
                }
            }, 300);

            return () => clearInterval(interval);
        }
    }, [recaptchaConfig]);

    if (status === "loading" || status === "authenticated") {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="text-center space-y-4">
                    <Loader2 className="h-10 w-10 animate-spin text-primary mx-auto" />
                    <p className="text-slate-500 text-sm font-medium">Memuat sesi Anda...</p>
                </div>
            </div>
        );
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        let recaptchaToken = "";
        if (recaptchaConfig.is_recaptcha_active) {
            recaptchaToken = (window as any).grecaptcha?.getResponse() || "";
            if (!recaptchaToken) {
                setError("Silakan lakukan verifikasi reCAPTCHA (Centang kotak).");
                setLoading(false);
                return;
            }
        }

        try {
            const res = await signIn("credentials", {
                email: formData.email.trim(),
                password: formData.password.trim(),
                recaptchaToken: recaptchaToken,
                redirect: false,
            });

            if (res?.error) {
                if (res.error.includes("reCAPTCHA") || res.error.includes("bot terdeteksi") || res.error.includes("Verifikasi")) {
                    setError(res.error);
                } else {
                    setError("Email atau password salah.");
                }
            } else {
                router.push("/admin");
                router.refresh();
            }
        } catch (err) {
            setError("Terjadi kesalahan sistem.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
            <div className="w-full max-w-md space-y-8">
                <div className="text-center">
                    <Link href="/" className="inline-flex items-center gap-2 mb-4">
                        <Shield className="h-10 w-10 text-primary" />
                        <span className="text-3xl font-bold tracking-tighter text-primary">SIPADU</span>
                    </Link>
                    <h2 className="text-2xl font-bold text-slate-900">Selamat Datang Kembali</h2>
                    <p className="text-slate-500 mt-2">Masuk ke dashboard untuk mengelola laporan</p>
                </div>

                <Card className="border-t-4 border-t-primary shadow-xl overflow-hidden">
                    <CardHeader>
                        <CardTitle>Login Petugas</CardTitle>
                        <CardDescription>Masukkan kredensial internal Anda</CardDescription>
                    </CardHeader>
                    <form onSubmit={handleSubmit}>
                        <CardContent className="space-y-4 pb-8">
                            {error && (
                                <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive text-sm flex items-center gap-2">
                                    <AlertCircle className="h-4 w-4" /> {error}
                                </div>
                            )}

                            {inactivityNotice && (
                                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-blue-700 text-sm flex items-center gap-2">
                                    <AlertCircle className="h-4 w-4 text-blue-600" /> Sesi Anda telah berakhir karena tidak ada aktivitas. Silakan masuk kembali.
                                </div>
                            )}

                            <div className="space-y-2">
                                <Label htmlFor="email">Email Dinas / Umum</Label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                                    <Input
                                        id="email"
                                        type="email"
                                        placeholder="nama@email.com"
                                        className="pl-10 h-11 bg-slate-50 border-slate-200 focus:bg-white transition-all shadow-none"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-1">
                                <Label htmlFor="password">Password</Label>
                                <div className="relative overflow-hidden rounded-lg border border-slate-200 shadow-sm">
                                    <div className="relative">
                                        <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                                        <Input
                                            id="password"
                                            type="password"
                                            className="pl-10 rounded-none border-0 border-b focus-visible:ring-0 h-11 bg-slate-50 focus:bg-white transition-all shadow-none"
                                            value={formData.password}
                                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                            required
                                        />
                                    </div>
                                    {recaptchaConfig.is_recaptcha_active && recaptchaConfig.recaptcha_site_key && (
                                        <div className="flex justify-center p-3 bg-slate-50 border-b">
                                            <div id="recaptcha-container"></div>
                                        </div>
                                    )}
                                    <Button
                                        type="submit"
                                        className="w-full bg-primary hover:bg-slate-800 rounded-none h-11 font-bold transition-colors shadow-none uppercase tracking-tighter"
                                        disabled={loading}
                                    >
                                        {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Sedang Masuk...</> : "Masuk ke Dashboard"}
                                    </Button>
                                </div>
                            </div>

                            <div className="relative py-4">
                                <div className="absolute inset-0 flex items-center">
                                    <span className="w-full border-t border-slate-200"></span>
                                </div>
                                <div className="relative flex justify-center text-xs uppercase">
                                    <span className="bg-white px-2 text-slate-400 font-bold">Atau masuk dengan</span>
                                </div>
                            </div>

                            <Button
                                type="button"
                                variant="outline"
                                className="w-full h-11 font-bold border-slate-200 hover:bg-slate-50 gap-3 shadow-none transition-all group"
                                onClick={() => signIn("google", { callbackUrl: "/admin" })}
                                disabled={loading}
                            >
                                <svg className="h-5 w-5 group-hover:scale-110 transition-transform" viewBox="0 0 24 24">
                                    <path
                                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                        fill="#4285F4"
                                    />
                                    <path
                                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                        fill="#34A853"
                                    />
                                    <path
                                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                                        fill="#FBBC05"
                                    />
                                    <path
                                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                                        fill="#EA4335"
                                    />
                                </svg>
                                Lanjutkan dengan Google
                            </Button>
                        </CardContent>
                        <CardFooter className="flex flex-col gap-4 bg-slate-50/50 border-t py-4">
                            <div className="text-center group">
                                <Link href="/" className="text-sm text-slate-500 hover:text-primary transition-colors font-medium">
                                    ← Kembali ke Portal Publik
                                </Link>
                            </div>
                        </CardFooter>
                    </form>
                </Card>

                <div className="text-center text-xs text-slate-400">
                    <p>© 2024 Inspektorat Kabupaten Trenggalek</p>
                    <p className="mt-1">Hanya untuk penggunaan internal resmi</p>
                </div>
            </div>
        </div>
    );
}
