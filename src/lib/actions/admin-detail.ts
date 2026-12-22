"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth-utils";
import { notifyStatusChange } from "./notifikasi";
import { writeAuditLog } from "@/lib/audit";

export async function getReportDetail(id: string) {
    const session = await requireAdmin();
    const role = (session.user as any).role;
    const opdId = (session.user as any).opd_id;

    const laporan = await prisma.laporan.findUnique({
        where: { id },
        include: {
            opd: true,
            petugas: true,
            user: true,
            lampiran: true,
            riwayat: {
                include: { user: true },
                orderBy: { created_at: "desc" }
            },
            pesan: {
                include: { user: true },
                orderBy: { created_at: "asc" }
            }
        }
    });

    if (!laporan) return null;

    if (role === "asn" && laporan.opd_id !== opdId) {
        throw new Error("Unauthorized: Anda tidak berhak melihat laporan dari OPD lain.");
    }

    const { decrypt } = require("@/lib/crypto");
    laporan.no_hp_pelapor = decrypt(laporan.no_hp_pelapor);

    return laporan;
}

export async function updateReportStatus(id: string, newStatus: any, notes: string) {
    const session = await requireAdmin();
    const userId = (session.user as any).id;
    const role = (session.user as any).role;
    const opdId = (session.user as any).opd_id;

    // Get current status for history
    const current = await prisma.laporan.findUnique({
        where: { id },
        select: { status: true, opd_id: true }
    });

    if (!current) throw new Error("Report not found");
    if (role === "asn" && current.opd_id !== opdId) {
        throw new Error("Unauthorized: Anda tidak berhak mengubah laporan dari OPD lain.");
    }
    if (current.status === newStatus) {
        throw new Error("Status tersebut sedang aktif. Pilih status lain yang belum digunakan.");
    }

    const updated = await prisma.laporan.update({
        where: { id },
        data: {
            status: newStatus,
            riwayat: {
                create: {
                    status_lama: current.status,
                    status_baru: newStatus,
                    catatan: notes,
                    changed_by: userId
                }
            }
        }
    });

    revalidatePath(`/admin/laporan/${id}`);

    await writeAuditLog({
        action: "REPORT_STATUS_UPDATED",
        entity: "laporan",
        entityId: id,
        userId,
        userEmail: session.user?.email,
        userRole: role,
        details: { from: current.status, to: newStatus },
    });

    // Non-blocking notification
    notifyStatusChange(updated, current.status, newStatus, notes).catch(err => console.error("Notification failed:", err));

    return updated;
}

export async function sendAdminMessage(laporanId: string, text: string, fileUrl?: string, fileName?: string) {
    const session = await requireAdmin();
    const userId = (session.user as any).id;
    const role = (session.user as any).role;
    const opdId = (session.user as any).opd_id;

    const laporan = await prisma.laporan.findUnique({
        where: { id: laporanId },
        select: { opd_id: true }
    });
    if (!laporan) throw new Error("Laporan tidak ditemukan");
    if (role === "asn" && laporan.opd_id !== opdId) {
        throw new Error("Unauthorized: Anda tidak berhak membalas laporan dari OPD lain.");
    }

    const safeFileUrl = fileUrl
        ? (fileUrl.startsWith("/api/uploads/") && !fileUrl.includes("..") ? fileUrl : null)
        : null;
    if (fileUrl && !safeFileUrl) {
        throw new Error("URL lampiran tidak valid.");
    }

    const message = await prisma.pesan.create({
        data: {
            laporan_id: laporanId,
            user_id: userId,
            teks: text,
            file_url: safeFileUrl,
            file_name: fileName ? fileName.slice(0, 255) : null,
            is_internal: false // Visible to reporter
        }
    });

    revalidatePath(`/admin/laporan/${laporanId}`);
    return message;
}

export async function getAssignableStaf() {
    const session = await requireAdmin();
    // Hanya ijinkan role pimpinan yang menugaskan petugas
    const role = (session.user as any).role;
    if (role !== "pimpinan") {
        throw new Error("Unauthorized: Hanya Pimpinan yang dapat menugaskan petugas.");
    }

    return await prisma.user.findMany({
        where: {
            role: { in: ["petugas", "asn", "pimpinan"] },
            is_aktif: true
        },
        select: {
            id: true,
            nama: true,
            email: true,
            role: true,
            opd: {
                select: { nama: true }
            }
        },
        orderBy: { nama: "asc" }
    });
}

export async function assignReportPetugas(laporanId: string, petugasId: string | null) {
    const session = await requireAdmin();
    const role = (session.user as any).role;
    const changerId = (session.user as any).id;
    
    if (role !== "pimpinan") {
        throw new Error("Unauthorized: Hanya Pimpinan yang dapat menugaskan petugas.");
    }

    const currentLaporan = await prisma.laporan.findUnique({
        where: { id: laporanId },
        select: { petugas_id: true, status: true }
    });

    if (!currentLaporan) throw new Error("Laporan tidak ditemukan.");

    let catatan = "Petugas penanggung jawab dihapus";
    let petugasNama = "";

    if (petugasId) {
        const targetUser = await prisma.user.findUnique({
            where: { id: petugasId },
            select: { nama: true }
        });
        if (targetUser) {
            petugasNama = targetUser.nama;
            catatan = `Penugasan penanggung jawab laporan kepada: ${petugasNama}`;
        }
    }

    const updated = await prisma.laporan.update({
        where: { id: laporanId },
        data: {
            petugas_id: petugasId,
            riwayat: {
                create: {
                    status_lama: currentLaporan.status,
                    status_baru: currentLaporan.status, // Tetap menggunakan status saat ini
                    catatan: catatan,
                    changed_by: changerId
                }
            }
        }
    });

    revalidatePath(`/admin/laporan/${laporanId}`);

    await writeAuditLog({
        action: "REPORT_ASSIGNED",
        entity: "laporan",
        entityId: laporanId,
        userId: changerId,
        userEmail: session.user?.email,
        userRole: role,
        details: { petugas_id: petugasId, petugas_nama: petugasNama || null },
    });

    return updated;
}

export async function getPengaturan() {
    const session = await requireAdmin(); // Petugas & Pimpinan boleh membaca
    
    let pengaturan = await prisma.pengaturan.findUnique({
        where: { id: "system" }
    });

    if (!pengaturan) {
        pengaturan = await prisma.pengaturan.create({
            data: {
                id: "system",
                recaptcha_site_key: "",
                recaptcha_secret_key: "",
                is_recaptcha_active: false,
                allow_hard_delete: true
            }
        });
    }

    return pengaturan;
}

export async function updatePengaturan(data: { recaptcha_site_key: string; recaptcha_secret_key: string; is_recaptcha_active: boolean; allow_hard_delete?: boolean }) {
    const { requirePimpinan } = require("@/lib/auth-utils");
    const session = await requirePimpinan(); // Hanya pimpinan yang boleh menyimpan/mengedit settings

    const updated = await prisma.pengaturan.upsert({
        where: { id: "system" },
        update: {
            recaptcha_site_key: data.recaptcha_site_key,
            recaptcha_secret_key: data.recaptcha_secret_key,
            is_recaptcha_active: data.is_recaptcha_active,
            ...(data.allow_hard_delete !== undefined && { allow_hard_delete: data.allow_hard_delete })
        },
        create: {
            id: "system",
            recaptcha_site_key: data.recaptcha_site_key,
            recaptcha_secret_key: data.recaptcha_secret_key,
            is_recaptcha_active: data.is_recaptcha_active,
            allow_hard_delete: data.allow_hard_delete ?? true
        }
    });

    await writeAuditLog({
        action: "SETTINGS_UPDATED",
        entity: "pengaturan",
        entityId: "system",
        userId: (session.user as any).id,
        userEmail: session.user?.email,
        userRole: (session.user as any).role,
        details: {
            is_recaptcha_active: data.is_recaptcha_active,
            allow_hard_delete: updated.allow_hard_delete,
        },
    });

    revalidatePath("/admin/pengaturan");
    return updated;
}

export async function getPublicSettings() {
    // Publik boleh membaca Site Key & status aktif reCAPTCHA (tapi Secret Key tidak boleh dikembalikan!)
    const pengaturan = await prisma.pengaturan.findUnique({
        where: { id: "system" },
        select: {
            is_recaptcha_active: true,
            recaptcha_site_key: true
        }
    });

    return pengaturan || { is_recaptcha_active: false, recaptcha_site_key: null };
}

export async function deleteLaporan(laporanId: string, confirmationKode: string, alasan: string) {
    const { requirePimpinan } = require("@/lib/auth-utils");
    const session = await requirePimpinan();
    const userId = (session.user as any).id;

    if (!alasan || alasan.trim().length < 3) {
        throw new Error("Alasan penghapusan wajib diisi (minimal 3 karakter).");
    }

    const laporan = await prisma.laporan.findUnique({
        where: { id: laporanId },
        select: { id: true, kode: true, status: true }
    });

    if (!laporan) {
        throw new Error("Laporan tidak ditemukan.");
    }

    if (laporan.kode.trim() !== confirmationKode.trim()) {
        throw new Error("Kode konfirmasi tidak sesuai dengan kode laporan ini.");
    }

    // Cek pengaturan mode hapus (Hard Delete vs Soft Delete)
    const pengaturan = await getPengaturan();
    const isHardDeleteMode = pengaturan?.allow_hard_delete ?? true;

    if (isHardDeleteMode) {
        console.log(`[AUDIT HARD DELETE] Kode: ${laporan.kode}, ID: ${laporanId}, Alasan: ${alasan}`);
        
        // Ambil data lampiran sebelum dihapus dari DB untuk menghapus file fisik di disk
        const lampirans = await prisma.lampiran.findMany({
            where: { laporan_id: laporanId },
            select: { url_storage: true }
        });

        await prisma.$transaction(async (tx) => {
            await tx.lampiran.deleteMany({ where: { laporan_id: laporanId } });
            await tx.pesan.deleteMany({ where: { laporan_id: laporanId } });
            await tx.riwayatStatus.deleteMany({ where: { laporan_id: laporanId } });
            await tx.notifikasi.deleteMany({ where: { laporan_id: laporanId } });
            await tx.laporan.delete({ where: { id: laporanId } });
        });

        // Hapus file fisik dari disk
        const fs = require("fs");
        const path = require("path");
        for (const lampiran of lampirans) {
            const filename = lampiran.url_storage.split("/").pop();
            if (filename) {
                const filePath = path.join(process.cwd(), "uploads", filename);
                try {
                    if (fs.existsSync(filePath)) {
                        fs.unlinkSync(filePath);
                    }
                } catch (err) {
                    console.error("Gagal menghapus file fisik lampiran:", filePath, err);
                }
            }
        }
    } else {
        console.log(`[AUDIT SOFT DELETE / ARSIP] Kode: ${laporan.kode}, ID: ${laporanId}, Alasan: ${alasan}`);
        await prisma.laporan.update({
            where: { id: laporanId },
            data: {
                is_deleted: true,
                deleted_at: new Date(),
                riwayat: {
                    create: {
                        status_lama: laporan.status,
                        status_baru: laporan.status,
                        catatan: `[DISAMARKAN / TERHAPUS]: ${alasan}`,
                        changed_by: userId
                    }
                }
            }
        });
    }

    await writeAuditLog({
        action: isHardDeleteMode ? "REPORT_HARD_DELETED" : "REPORT_SOFT_DELETED",
        entity: "laporan",
        entityId: laporanId,
        userId,
        userEmail: session.user?.email,
        userRole: (session.user as any).role,
        details: { kode: laporan.kode, alasan: alasan.trim() },
    });

    revalidatePath("/admin/laporan");
    revalidatePath("/admin");

    return { success: true, isHardDelete: isHardDeleteMode };
}

export async function restoreLaporan(laporanId: string) {
    const { requirePimpinan } = require("@/lib/auth-utils");
    const session = await requirePimpinan();
    const userId = (session.user as any).id;

    const laporan = await prisma.laporan.findUnique({
        where: { id: laporanId },
        select: { id: true, kode: true, status: true }
    });

    if (!laporan) throw new Error("Laporan tidak ditemukan.");

    await prisma.laporan.update({
        where: { id: laporanId },
        data: {
            is_deleted: false,
            deleted_at: null,
            riwayat: {
                create: {
                    status_lama: laporan.status,
                    status_baru: laporan.status,
                    catatan: "Laporan dipulihkan kembali dari arsip terhapus.",
                    changed_by: userId
                }
            }
        }
    });

    await writeAuditLog({
        action: "REPORT_RESTORED",
        entity: "laporan",
        entityId: laporanId,
        userId,
        userEmail: session.user?.email,
        userRole: (session.user as any).role,
        details: { kode: laporan.kode },
    });

    revalidatePath("/admin/laporan");
    revalidatePath("/admin");

    return { success: true };
}


