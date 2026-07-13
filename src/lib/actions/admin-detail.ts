"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth-utils";
import { notifyStatusChange } from "./notifikasi";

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

    return laporan;
}

export async function updateReportStatus(id: string, newStatus: any, notes: string) {
    const session = await requireAdmin();
    const userId = (session.user as any).id;

    // Get current status for history
    const current = await prisma.laporan.findUnique({
        where: { id },
        select: { status: true }
    });

    if (!current) throw new Error("Report not found");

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

    // Non-blocking notification
    notifyStatusChange(updated, current.status, newStatus, notes).catch(err => console.error("Notification failed:", err));

    return updated;
}

export async function sendAdminMessage(laporanId: string, text: string) {
    const session = await requireAdmin();
    const userId = (session.user as any).id;

    const message = await prisma.pesan.create({
        data: {
            laporan_id: laporanId,
            user_id: userId,
            teks: text,
            is_internal: false // Visible to reporter
        }
    });

    revalidatePath(`/admin/laporan/${laporanId}`);
    return message;
}
