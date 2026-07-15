"use server";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-utils";
import { Role } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { hash } from "bcryptjs";

export async function getAllUsers() {
    await requireAdmin();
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
}

export async function updateUserRole(id: string, role: Role) {
    await requireAdmin();
    await prisma.user.update({
        where: { id },
        data: { role }
    });
    revalidatePath("/admin/users");
    return { success: true };
}

export async function toggleUserStatus(id: string, isAktif: boolean) {
    await requireAdmin();
    await prisma.user.update({
        where: { id },
        data: { is_aktif: isAktif }
    });
    revalidatePath("/admin/users");
    return { success: true };
}

export async function deleteUser(id: string) {
    const session = await requireAdmin();

    // Prevent self-deletion
    if ((session.user as any).id === id) {
        throw new Error("Anda tidak dapat menghapus akun Anda sendiri.");
    }

    // Check if user has linked data (reports, messages, etc.)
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

    if (!user) throw new Error("User tidak ditemukan.");

    const hasData = user._count.laporan > 0 ||
        user._count.ditugaskan > 0 ||
        user._count.pesan > 0 ||
        user._count.riwayat > 0;

    if (hasData) {
        // Soft delete or reject
        throw new Error("Tidak dapat menghapus user yang memiliki data transaksi (laporan/pesan). Silakan non-aktifkan akun ini saja.");
    }

    await prisma.user.delete({
        where: { id }
    });

    revalidatePath("/admin/users");
    return { success: true };
}

export async function createUser(data: any) {
    await requireAdmin();
    
    // Check if email exist
    const existing = await prisma.user.findUnique({
        where: { email: data.email }
    });
    if (existing) throw new Error("Email sudah terdaftar.");

    // Validate password complexity
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
    if (!passwordRegex.test(data.password)) {
        throw new Error("Kata sandi minimal 8 karakter, serta wajib mengandung minimal 1 huruf besar, 1 huruf kecil, dan 1 angka.");
    }

    const hashedPassword = await hash(data.password, 10);

    await prisma.user.create({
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

    revalidatePath("/admin/users");
    return { success: true };
}

export async function resetUserPassword(id: string, newPassword: string) {
    await requireAdmin();
    
    const hashedPassword = await hash(newPassword, 10);
    
    await prisma.user.update({
        where: { id },
        data: { password: hashedPassword }
    });

    revalidatePath("/admin/users");
    return { success: true };
}

export async function changeOwnPassword(oldPassword: string, newPassword: string) {
    const { requireAuth } = require("@/lib/auth-utils");
    const session = await requireAuth();
    const userId = (session.user as any).id;
    const bcrypt = require("bcryptjs");

    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { password: true }
    });

    if (!user || !user.password) {
        throw new Error("Pengguna atau kata sandi tidak ditemukan.");
    }

    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
        throw new Error("Kata sandi lama yang Anda masukkan salah.");
    }

    // Validate password complexity
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
    if (!passwordRegex.test(newPassword)) {
        throw new Error("Kata sandi baru minimal 8 karakter, serta wajib mengandung minimal 1 huruf besar, 1 huruf kecil, dan 1 angka.");
    }

    const hashedNewPassword = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
        where: { id: userId },
        data: { password: hashedNewPassword }
    });

    return { success: true };
}
