import { NextRequest, NextResponse } from "next/server";
import { readFile } from "fs/promises";
import { join } from "path";
import { existsSync } from "fs";
import { prisma } from "@/lib/prisma";
import { getSession, verifyTrackingToken } from "@/lib/auth-utils";
import { decrypt } from "@/lib/crypto";
import { writeAuditLog } from "@/lib/audit";

/**
 * Endpoint API untuk melayani penyajian berkas lampiran dinamis
 * dari folder /uploads secara aman dengan verifikasi session atau tracking token.
 */
export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ filename: string }> }
) {
    try {
        const { filename } = await params;

        // Penguatan keamanan: Mencegah serangan directory traversal (e.g. filename = ../../.env)
        if (!filename || filename.includes("..") || filename.includes("/") || filename.includes("\\")) {
            return new NextResponse("Akses ditolak: Nama berkas tidak sah.", { status: 400 });
        }

        const storageUrl = `/api/uploads/${filename}`;
        const session = await getSession();
        let authorized = false;

        if (session?.user) {
            const userId = (session.user as any).id;
            const user = await prisma.user.findUnique({
                where: { id: userId },
                select: { role: true, is_aktif: true, opd_id: true }
            });

            if (user?.is_aktif) {
                if (user.role === "petugas" || user.role === "pimpinan") {
                    authorized = true;
                } else if (user.role === "asn" && user.opd_id) {
                    const lampiran = await prisma.lampiran.findFirst({
                        where: { url_storage: storageUrl, laporan: { opd_id: user.opd_id } },
                        select: { id: true }
                    });
                    const pesan = !lampiran
                        ? await prisma.pesan.findFirst({
                            where: { file_url: storageUrl, laporan: { opd_id: user.opd_id } },
                            select: { id: true }
                        })
                        : null;
                    authorized = Boolean(lampiran || pesan);
                }
            }
        }

        if (!authorized) {
            const kode = req.nextUrl.searchParams.get("kode");
            const token = req.nextUrl.searchParams.get("token");

            if (kode && token) {
                const report = await prisma.laporan.findFirst({
                    where: {
                        kode,
                        is_deleted: false,
                        OR: [
                            { lampiran: { some: { url_storage: storageUrl } } },
                            { pesan: { some: { file_url: storageUrl, is_internal: false } } }
                        ]
                    },
                    select: { kode: true, no_hp_pelapor: true }
                });

                if (report) {
                    const decryptedNoHp = decrypt(report.no_hp_pelapor);
                    authorized = verifyTrackingToken(report.kode, decryptedNoHp, token);
                }
            }
        }

        if (!authorized) {
            await writeAuditLog({
                action: "ATTACHMENT_ACCESS_DENIED",
                entity: "lampiran",
                entityId: filename,
                userId: session?.user ? (session.user as any).id : null,
                userEmail: session?.user?.email ?? null,
                userRole: session?.user ? (session.user as any).role : null,
                ipAddress: req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || null,
                userAgent: req.headers.get("user-agent") || null,
            });
            return new NextResponse("Akses ditolak.", { status: 403 });
        }

        const filePath = join(process.cwd(), "uploads", filename);

        if (!existsSync(filePath)) {
            return new NextResponse("Berkas tidak ditemukan.", { status: 404 });
        }

        const fileBuffer = await readFile(filePath);

        await writeAuditLog({
            action: "ATTACHMENT_DOWNLOADED",
            entity: "lampiran",
            entityId: filename,
            userId: session?.user ? (session.user as any).id : null,
            userEmail: session?.user?.email ?? null,
            userRole: session?.user ? (session.user as any).role : "tracking_token",
            ipAddress: req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || null,
            userAgent: req.headers.get("user-agent") || null,
        });

        // Deteksi jenis berkas mime-type
        const ext = filename.split(".").pop()?.toLowerCase();
        let contentType = "application/octet-stream";

        if (ext === "pdf") {
            contentType = "application/pdf";
        } else if (ext === "png") {
            contentType = "image/png";
        } else if (ext === "jpg" || ext === "jpeg") {
            contentType = "image/jpeg";
        }

        return new NextResponse(fileBuffer, {
            headers: {
                "Content-Type": contentType,
                "Content-Disposition": `inline; filename="${filename}"`,
                "X-Content-Type-Options": "nosniff",
                "Cache-Control": "private, no-store"
            }
        });
    } catch (error) {
        console.error("Gagal menyajikan berkas:", error);
        return new NextResponse("Gagal membaca berkas.", { status: 500 });
    }
}
