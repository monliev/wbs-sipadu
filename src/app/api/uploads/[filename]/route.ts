import { NextRequest, NextResponse } from "next/server";
import { readFile } from "fs/promises";
import { join } from "path";
import { existsSync } from "fs";

/**
 * Endpoint API untuk melayani penyajian berkas lampiran dinamis
 * dari folder /uploads secara aman (mencegah error 404 static cache Next.js di VPS).
 */
export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ filename: string }> }
) {
    try {
        const { filename } = await params;
        
        // Penguatan keamanan: Mencegah serangan directory traversal (e.g. filename = ../../.env)
        if (filename.includes("..") || filename.includes("/") || filename.includes("\\")) {
            return new NextResponse("Akses ditolak: Nama berkas tidak sah.", { status: 400 });
        }

        const filePath = join(process.cwd(), "uploads", filename);

        if (!existsSync(filePath)) {
            return new NextResponse("Berkas tidak ditemukan.", { status: 404 });
        }

        const fileBuffer = await readFile(filePath);
        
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
                "Content-Disposition": `inline; filename="${filename}"`
            }
        });
    } catch (error) {
        console.error("Gagal menyajikan berkas:", error);
        return new NextResponse("Gagal membaca berkas.", { status: 500 });
    }
}
