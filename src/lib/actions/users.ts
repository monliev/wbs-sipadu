"use server";

import { prisma } from "@/lib/prisma";
import { requirePimpinan } from "@/lib/auth-utils";
import { Role } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { hash } from "bcryptjs";
import { writeAuditLog } from "@/lib/audit";

export async function getAllUsers() {
    try {
        await requirePimpinan();
        const users = await prisma.user.findMany({
            orderBy: { created_at: "desc" },
            include: {
                _count: {
                    select: { laporan: true }
                }
            }
        });

        return users.map(user => ({
            ...user,
            created_at: user.created_at.toISOString(),
            updated_at: user.updated_at.toISOString()
        }));
    } catch (err: any) {
        console.error("Gagal mengambil data user:", err);
        throw err; // Lempar ulang karena di-load di RSC/Server component
    }
}

export async function updateUserRole(id: string, role: Role) {
    try {
        const session = await requirePimpinan();
        await prisma.user.update({
            where: { id },
            data: { role }
        });
        await writeAuditLog({
            action: "USER_ROLE_UPDATED",
            entity: "user",
            entityId: id,
            userId: (session.user as any).id,
            userEmail: session.user?.email,
            userRole: (session.user as any).role,
            details: { newRole: role },
        });
        revalidatePath("/admin/users");
        return { success: true };
    } catch (err: any) {
        console.error("Gagal memperbarui role:", err);
        return { success: false, error: err.message || "Gagal memperbarui role." };
    }
}

export async function toggleUserStatus(id: string, isAktif: boolean) {
    try {
        const session = await requirePimpinan();
        await prisma.user.update({
            where: { id },
            data: { is_aktif: isAktif }
        });
        await writeAuditLog({
            action: "USER_STATUS_TOGGLED",
            entity: "user",
            entityId: id,
            userId: (session.user as any).id,
            userEmail: session.user?.email,
            userRole: (session.user as any).role,
            details: { is_aktif: isAktif },
        });
        revalidatePath("/admin/users");
        return { success: true };
    } catch (err: any) {
        console.error("Gagal mengubah status user:", err);
        return { success: false, error: err.message || "Gagal mengubah status user." };
    }
}

export async function deleteUser(id: string) {
    try {
        const session = await requirePimpinan();

        // Cegah menghapus diri sendiri
        if ((session.user as any).id === id) {
            return { success: false, error: "Anda tidak dapat menghapus akun Anda sendiri." };
        }

        // Cek relasi data
        const user = await prisma.user.findUnique({
            where: { id },
            include: {
                _count: {
                    select: {
                        laporan: true,
                        ditugaskan: true,
                        pesan: true,
                        riwayat: true
                    }
                }
            }
        });

        if (!user) {
            return { success: false, error: "User tidak ditemukan." };
        }

        const hasData = user._count.laporan > 0 ||
            user._count.ditugaskan > 0 ||
            user._count.pesan > 0 ||
            user._count.riwayat > 0;

        if (hasData) {
            return { success: false, error: "Tidak dapat menghapus user yang memiliki data transaksi (laporan/pesan). Silakan nonaktifkan akun saja." };
        }

        await prisma.user.delete({
            where: { id }
        });

        await writeAuditLog({
            action: "USER_DELETED",
            entity: "user",
            entityId: id,
            userId: (session.user as any).id,
            userEmail: session.user?.email,
            userRole: (session.user as any).role,
            details: { targetEmail: user.email, targetRole: user.role },
        });

        revalidatePath("/admin/users");
        return { success: true };
    } catch (err: any) {
        console.error("Gagal menghapus user:", err);
        return { success: false, error: err.message || "Gagal menghapus user." };
    }
}

export async function createUser(data: any) {
    try {
        const session = await requirePimpinan();
        
        // Cek email
        const existing = await prisma.user.findUnique({
            where: { email: data.email }
        });
        if (existing) {
            return { success: false, error: "Email sudah terdaftar." };
        }

        // Validasi kebijakan password
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z0-9]).{8,}$/;
        if (!passwordRegex.test(data.password)) {
            return { success: false, error: "Kata sandi minimal 8 karakter, serta wajib mengandung minimal 1 huruf besar, 1 huruf kecil, 1 angka, dan 1 tanda baca." };
        }

        const hashedPassword = await hash(data.password, 10);

        const created = await prisma.user.create({
            data: {
                nama: data.nama,
                email: data.email,
                password: hashedPassword,
                role: data.role,
                no_hp: data.no_hp || "0",
                provider: "email",
                opd_id: data.opd_id ? Number(data.opd_id) : null
            }
        });

        await writeAuditLog({
            action: "USER_CREATED",
            entity: "user",
            entityId: created.id,
            userId: (session.user as any).id,
            userEmail: session.user?.email,
            userRole: (session.user as any).role,
            details: { targetEmail: created.email, targetRole: created.role, opd_id: created.opd_id },
        });

        revalidatePath("/admin/users");
        return { success: true };
    } catch (err: any) {
        console.error("Gagal membuat user baru:", err);
        return { success: false, error: err.message || "Gagal mendaftarkan user baru." };
    }
}

export async function resetUserPassword(id: string, newPassword: string) {
    try {
        const session = await requirePimpinan();
        
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z0-9]).{8,}$/;
        if (!passwordRegex.test(newPassword)) {
            return { success: false, error: "Kata sandi baru minimal 8 karakter, serta wajib mengandung minimal 1 huruf besar, 1 huruf kecil, 1 angka, dan 1 tanda baca." };
        }

        const hashedPassword = await hash(newPassword, 10);
        
        await prisma.user.update({
            where: { id },
            data: { password: hashedPassword }
        });

        await writeAuditLog({
            action: "USER_PASSWORD_RESET",
            entity: "user",
            entityId: id,
            userId: (session.user as any).id,
            userEmail: session.user?.email,
            userRole: (session.user as any).role,
        });

        revalidatePath("/admin/users");
        return { success: true };
    } catch (err: any) {
        console.error("Gagal mereset password:", err);
        return { success: false, error: err.message || "Gagal mereset password." };
    }
}

export async function changeOwnPassword(oldPassword: string, newPassword: string) {
    try {
        const { requireAuth } = require("@/lib/auth-utils");
        const session = await requireAuth();
        const userId = (session.user as any).id;
        const bcrypt = require("bcryptjs");

        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { password: true }
        });

        if (!user || !user.password) {
            return { success: false, error: "Pengguna atau kata sandi tidak ditemukan." };
        }

        const isMatch = await bcrypt.compare(oldPassword, user.password);
        if (!isMatch) {
            return { success: false, error: "Kata sandi lama yang Anda masukkan salah." };
        }

        // Validasi kebijakan password
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z0-9]).{8,}$/;
        if (!passwordRegex.test(newPassword)) {
            return { success: false, error: "Kata sandi baru minimal 8 karakter, serta wajib mengandung minimal 1 huruf besar, 1 huruf kecil, 1 angka, dan 1 tanda baca." };
        }

        const hashedNewPassword = await bcrypt.hash(newPassword, 10);

        await prisma.user.update({
            where: { id: userId },
            data: { password: hashedNewPassword }
        });

        await writeAuditLog({
            action: "USER_PASSWORD_CHANGED",
            entity: "user",
            entityId: userId,
            userId,
            userEmail: session.user?.email,
            userRole: (session.user as any).role,
        });

        return { success: true };
    } catch (err: any) {
        console.error("Gagal mengganti password mandiri:", err);
        return { success: false, error: err.message || "Gagal mengganti kata sandi." };
    }
}
