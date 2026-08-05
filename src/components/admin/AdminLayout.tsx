"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Shield, Bell, User, LogOut, BarChart3, FileText, PieChart, Users, Settings } from "lucide-react";
import { signOut, useSession } from "next-auth/react";

export default function AdminLayout({
    children,
    title,
    subtitle = "Ringkasan statistik sistem"
}: {
    children: React.ReactNode,
    title: string,
    subtitle?: string
}) {
    const pathname = usePathname();
    const { data: session } = useSession();
    const role = (session?.user as any)?.role;

    const menuItems = [
        { label: "Dashboard", href: "/admin", icon: BarChart3, roles: ["petugas", "asn", "pimpinan"] },
        { label: "Dashboard Pimpinan", href: "/admin/pimpinan", icon: PieChart, roles: ["pimpinan"] },
        { label: "Kelola Laporan", href: "/admin/laporan", icon: FileText, roles: ["petugas", "asn", "pimpinan"] },
        { label: "Manajemen User", href: "/admin/users", icon: Users, roles: ["pimpinan", "petugas"] },
        { label: "Profil Saya", href: "/admin/profil", icon: User, roles: ["petugas", "asn", "pimpinan"] },
        { label: "Pengaturan Sistem", href: "/admin/pengaturan", icon: Settings, roles: ["pimpinan"] },
        { label: "Info Keamanan & Sistem", href: "/admin/keamanan", icon: Shield, roles: ["petugas", "asn", "pimpinan"] },
    ].filter(item => item.roles.includes(role || ""));

    return (
        <div className="min-h-screen bg-slate-50 flex">
            {/* Sidebar */}
            <aside className="w-64 bg-slate-900 text-white flex flex-col hidden lg:flex">
                <div className="p-6 flex items-center gap-3 border-b border-slate-800">
                    <Shield className="h-8 w-8 text-primary" />
                    <span className="text-xl font-bold tracking-tighter text-white">SIPADU</span>
                </div>
                <nav className="flex-1 p-4 space-y-2">
                    {menuItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = pathname === item.href;

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`flex items-center gap-3 p-3 rounded-lg transition-all group ${isActive
                                    ? 'bg-primary text-white font-bold shadow-lg shadow-primary/20 scale-105'
                                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                                    }`}
                            >
                                <Icon className={`h-5 w-5 ${isActive ? '' : 'group-hover:scale-110 transition-transform'}`} />
                                <span className={`${isActive ? '' : 'font-medium'}`}>{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>
                <div className="p-4 border-t border-slate-800 bg-slate-950/50">
                    <div className="flex items-center gap-3 p-2 bg-slate-800/50 rounded-lg border border-slate-700/50">
                        <div className="w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center border border-primary/20">
                            <User className="h-5 w-5 text-primary" />
                        </div>
                        <div className="overflow-hidden">
                            <p className="text-[11px] font-bold truncate text-white uppercase tracking-tight">{session?.user?.name || "Admin"}</p>
                            <p className="text-[10px] text-slate-500 truncate">{session?.user?.email}</p>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col h-screen overflow-y-auto custom-scrollbar">
                <header className="h-16 bg-white border-b flex items-center justify-between px-8 sticky top-0 z-10 shadow-sm">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900 leading-none">{title}</h2>
                        <p className="text-[10px] text-slate-400 mt-1 uppercase tracking-widest font-bold">{subtitle}</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <button className="p-2 text-slate-400 hover:text-slate-600 bg-slate-50 rounded-full transition-colors relative" title="Notifikasi">
                            <Bell className="h-5 w-5" />
                            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary rounded-full border-2 border-white animate-pulse"></span>
                        </button>
                        <div className="h-6 w-px bg-slate-200" />
                        <button
                            onClick={() => signOut({ callbackUrl: '/auth/login' })}
                            className="flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-primary transition-all bg-slate-50 px-3 py-2 rounded-lg border border-slate-100 uppercase tracking-tighter"
                        >
                            Keluar <LogOut className="h-4 w-4" />
                        </button>
                    </div>
                </header>
                <div className="p-8">
                    {children}
                </div>
            </main>
        </div>
    );
}
