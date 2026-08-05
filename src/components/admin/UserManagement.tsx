"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
    User,
    Mail,
    Shield,
    Trash2,
    Search,
    UserPlus,
    Filter,
    RefreshCw,
    MoreVertical,
    CheckCircle2,
    XCircle
} from "lucide-react";
import { getAllUsers, updateUserRole, toggleUserStatus, deleteUser, createUser, resetUserPassword } from "@/lib/actions/users";
import { getOPDs } from "@/lib/actions/laporan";
import { toast } from "sonner";
import { format } from "date-fns";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

export default function UserManagement() {
    const [users, setUsers] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [roleFilter, setRoleFilter] = useState("all");

    // Modal states
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [isResetOpen, setIsResetOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState<any>(null);
    const [opds, setOpds] = useState<any[]>([]);

    // Form states
    const [formData, setFormData] = useState({ nama: "", email: "", role: "petugas", password: "", no_hp: "", opd_id: "" });
    const [newPassword, setNewPassword] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const [data, opdData] = await Promise.all([getAllUsers(), getOPDs()]);
            setUsers(data);
            setOpds(opdData);
        } catch (error) {
            toast.error("Gagal mengambil data");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleRoleChange = async (userId: string, newRole: any) => {
        try {
            const res = await updateUserRole(userId, newRole);
            if (res && !res.success) {
                toast.error(res.error || "Gagal memperbarui role");
                return;
            }
            setUsers(users.map(u => u.id === userId ? { ...u, role: newRole } : u));
            toast.success("Role user berhasil diperbarui");
        } catch (error: any) {
            toast.error("Gagal memperbarui role");
        }
    };

    const handleStatusToggle = async (userId: string, currentStatus: boolean) => {
        try {
            const res = await toggleUserStatus(userId, !currentStatus);
            if (res && !res.success) {
                toast.error(res.error || "Gagal mengubah status");
                return;
            }
            setUsers(users.map(u => u.id === userId ? { ...u, is_aktif: !currentStatus } : u));
            toast.success(`User berhasil ${!currentStatus ? 'diaktifkan' : 'dinonaktifkan'}`);
        } catch (error: any) {
            toast.error("Gagal mengubah status");
        }
    };

    const handleDeleteUser = async (userId: string) => {
        if (!confirm("Apakah Anda yakin ingin menghapus user ini?")) return;
        try {
            const res = await deleteUser(userId);
            if (res && !res.success) {
                toast.error(res.error || "Gagal menghapus user");
                return;
            }
            setUsers(users.filter(u => u.id !== userId));
            toast.success("User berhasil dihapus");
        } catch (error: any) {
            toast.error("Gagal menghapus user");
        }
    };

    const handleCreateUser = async (e: React.FormEvent) => {
        e.preventDefault();
        
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z0-9]).{8,}$/;
        if (!passwordRegex.test(formData.password)) {
            toast.error("Kata sandi minimal 8 karakter, serta wajib mengandung minimal 1 huruf besar, 1 huruf kecil, 1 angka, dan 1 tanda baca.");
            return;
        }

        setIsSubmitting(true);
        try {
            const payload: any = { ...formData };
            if (payload.role !== "asn") {
                delete payload.opd_id;
            } else if (!payload.opd_id) {
                toast.error("User ASN wajib memiliki instansi / OPD penugasan.");
                setIsSubmitting(false);
                return;
            }

            if (payload.opd_id) {
                payload.opd_id = parseInt(payload.opd_id);
            }

            const res = await createUser(payload);
            if (res && !res.success) {
                toast.error(res.error || "Gagal membuat user");
                setIsSubmitting(false);
                return;
            }
            
            toast.success("User berhasil ditambahkan!");
            setIsCreateOpen(false);
            setFormData({ nama: "", email: "", role: "petugas", password: "", no_hp: "", opd_id: "" });
            fetchData();
        } catch (error: any) {
             toast.error("Gagal membuat user");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleResetPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedUser) return;

        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z0-9]).{8,}$/;
        if (!passwordRegex.test(newPassword)) {
            toast.error("Kata sandi baru minimal 8 karakter, serta wajib mengandung minimal 1 huruf besar, 1 huruf kecil, 1 angka, dan 1 tanda baca.");
            return;
        }

        setIsSubmitting(true);
        try {
            const res = await resetUserPassword(selectedUser.id, newPassword);
            if (res && !res.success) {
                toast.error(res.error || "Gagal mereset password");
                setIsSubmitting(false);
                return;
            }
            toast.success("Password berhasil di-reset!");
            setIsResetOpen(false);
            setNewPassword("");
        } catch (error: any) {
            toast.error("Gagal mereset password");
        } finally {
            setIsSubmitting(false);
        }
    };

    const openResetModal = (user: any) => {
        setSelectedUser(user);
        setIsResetOpen(true);
    };

    const filteredUsers = users.filter(user => {
        const matchesSearch =
            user.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.email.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesRole = roleFilter === "all" || user.role === roleFilter;
        return matchesSearch && matchesRole;
    });

    const roleColors: any = {
        masyarakat: "bg-slate-100 text-slate-600",
        asn: "bg-blue-100 text-blue-700",
        petugas: "bg-purple-100 text-purple-700",
        pimpinan: "bg-amber-100 text-amber-700 font-bold",
    };

    if (isLoading) return (
        <div className="flex flex-col items-center justify-center p-20 gap-4">
            <RefreshCw className="h-8 w-8 animate-spin text-primary" />
            <p className="text-slate-500 font-medium">Memuat data user...</p>
        </div>
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-xl shadow-sm border">
                <div className="flex flex-1 gap-2 w-full">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                        <Input
                            placeholder="Cari nama atau email..."
                            className="pl-10 h-10 shadow-none border-slate-200"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <Select value={roleFilter} onValueChange={setRoleFilter}>
                        <SelectTrigger className="w-[180px] h-10 shadow-none border-slate-200">
                            <Filter className="h-4 w-4 mr-2 text-slate-400" />
                            <SelectValue placeholder="Filter Role" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Semua Role</SelectItem>
                            <SelectItem value="masyarakat">Masyarakat</SelectItem>
                            <SelectItem value="asn">ASN</SelectItem>
                            <SelectItem value="petugas">Petugas</SelectItem>
                            <SelectItem value="pimpinan">Pimpinan</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" className="font-bold shadow-none" onClick={fetchData}>
                        <RefreshCw className="h-4 w-4 mr-2" /> Refresh
                    </Button>
                    <Button className="font-bold shadow-none" onClick={() => setIsCreateOpen(true)}>
                        <UserPlus className="h-4 w-4 mr-2" /> Tambah User
                    </Button>
                </div>
            </div>

            <Card className="border-none shadow-sm overflow-hidden bg-white">
                <CardHeader className="bg-white border-b pb-4">
                    <CardTitle className="text-lg flex items-center gap-2">
                        <Shield className="h-5 w-5 text-primary" /> Daftar Pengguna Sistem
                    </CardTitle>
                    <CardDescription>Kelola hak akses dan status akun seluruh personel pengguna aplikasi.</CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="text-[10px] text-slate-400 uppercase bg-slate-50/50 border-b font-black tracking-widest">
                                <tr>
                                    <th className="px-6 py-4">Nama & Email</th>
                                    <th className="px-6 py-4">Role</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4">Provider</th>
                                    <th className="px-6 py-4 text-center">Laporan</th>
                                    <th className="px-6 py-4 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {filteredUsers.map((user) => (
                                    <tr key={user.id} className="hover:bg-slate-50/50 transition-colors group">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold ${user.is_aktif ? 'bg-primary/10 text-primary' : 'bg-slate-200 text-slate-400'}`}>
                                                    {user.nama.charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-slate-800">{user.nama}</p>
                                                    <p className="text-xs text-slate-500 flex items-center gap-1">
                                                        <Mail className="h-3 w-3" /> {user.email}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <Select
                                                defaultValue={user.role}
                                                onValueChange={(val) => handleRoleChange(user.id, val)}
                                            >
                                                <SelectTrigger className={`h-8 w-[130px] border-none shadow-none text-xs font-bold rounded-full px-3 ${roleColors[user.role]}`}>
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="masyarakat">Masyarakat</SelectItem>
                                                    <SelectItem value="asn">ASN</SelectItem>
                                                    <SelectItem value="petugas">Petugas</SelectItem>
                                                    <SelectItem value="pimpinan">Pimpinan</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </td>
                                        <td className="px-6 py-4">
                                            <button
                                                onClick={() => handleStatusToggle(user.id, user.is_aktif)}
                                                className={`flex items-center gap-1.5 text-[10px] font-black uppercase px-2 py-1 rounded-md border transition-all ${user.is_aktif
                                                        ? 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100'
                                                        : 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100'
                                                    }`}
                                            >
                                                {user.is_aktif ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                                                {user.is_aktif ? "Aktif" : "Nonaktif"}
                                            </button>
                                        </td>
                                        <td className="px-6 py-4">
                                            <Badge variant="outline" className="text-[10px] font-bold py-0 h-5 border-slate-200 uppercase">
                                                {user.provider}
                                            </Badge>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                                                {user._count?.laporan || 0}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-primary">
                                                        <MoreVertical className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end" className="w-48">
                                                    <DropdownMenuLabel className="text-[10px] uppercase font-bold text-slate-400">Tindakan Cepat</DropdownMenuLabel>
                                                    <DropdownMenuItem
                                                        className="text-xs font-medium cursor-pointer"
                                                        onClick={() => openResetModal(user)}
                                                    >
                                                        Reset Password
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem
                                                        className="text-xs font-medium cursor-pointer"
                                                        onClick={() => handleStatusToggle(user.id, user.is_aktif)}
                                                    >
                                                        {user.is_aktif ? "Nonaktifkan Akses" : "Aktifkan Kembali"}
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem
                                                        className="text-xs font-bold text-destructive hover:bg-destructive/10 cursor-pointer"
                                                        onClick={() => handleDeleteUser(user.id)}
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5 mr-2" /> Hapus Permanen
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>

            <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Mendaftarkan Pengguna Baru</DialogTitle>
                        <DialogDescription>
                            Isi formulir berikut untuk memberikan akses staf/admin baru.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleCreateUser} className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm font-semibold">Nama Lengkap</label>
                            <Input required value={formData.nama} onChange={e => setFormData({ ...formData, nama: e.target.value })} placeholder="Cth: Budi Santoso" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold">Email</label>
                            <Input type="email" required value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} placeholder="Cth: budi@trenggalekkab.go.id" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold">Role Akses</label>
                            <Select value={formData.role} onValueChange={(v) => setFormData({ ...formData, role: v, opd_id: "" })}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="masyarakat">Masyarakat</SelectItem>
                                    <SelectItem value="asn">ASN (Petugas Dinas)</SelectItem>
                                    <SelectItem value="petugas">Petugas (Inspektorat / Pusat)</SelectItem>
                                    <SelectItem value="pimpinan">Pimpinan</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        {formData.role === "asn" && (
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-primary">Instansi Penugasan (Khusus ASN)</label>
                                <Select value={formData.opd_id} onValueChange={(v) => setFormData({ ...formData, opd_id: v })}>
                                    <SelectTrigger className="border-primary">
                                        <SelectValue placeholder="Pilih Instansi / OPD" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {opds.map((opd) => (
                                            <SelectItem key={opd.id} value={opd.id.toString()}>{opd.nama}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        )}
                        <div className="space-y-2">
                            <label className="text-sm font-semibold">No. HP (Opsional)</label>
                            <Input value={formData.no_hp} onChange={e => setFormData({ ...formData, no_hp: e.target.value })} placeholder="Cth: 0812..." />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold">Password Awal</label>
                            <Input type="password" required value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} placeholder="Min. 8 karakter (huruf besar, kecil, angka, tanda baca)" minLength={8} />
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>Batal</Button>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting ? "Menyimpan..." : "Buat Akun"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog open={isResetOpen} onOpenChange={setIsResetOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Reset Password - {selectedUser?.nama}</DialogTitle>
                        <DialogDescription>
                            Masukkan sandi baru untuk akun {selectedUser?.email}.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleResetPassword} className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm font-semibold">Password Baru</label>
                            <Input type="password" required value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="Min. 8 karakter (huruf besar, kecil, angka, tanda baca)" minLength={8} />
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setIsResetOpen(false)}>Batal</Button>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting ? "Memproses..." : "Simpan Password"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}
