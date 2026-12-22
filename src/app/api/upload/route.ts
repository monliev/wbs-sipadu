import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { nanoid } from "nanoid";
import { existsSync } from "fs";
import { checkRateLimit } from "@/lib/rate-limit";

function hasValidMagicBytes(buffer: Buffer, ext: string): boolean {
    if (buffer.length < 4) return false;
    if (ext === "jpg" || ext === "jpeg") {
        return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    }
    if (ext === "png") {
        return (
            buffer.length >= 8 &&
            buffer[0] === 0x89 &&
            buffer[1] === 0x50 &&
            buffer[2] === 0x4e &&
            buffer[3] === 0x47 &&
            buffer[4] === 0x0d &&
            buffer[5] === 0x0a &&
            buffer[6] === 0x1a &&
            buffer[7] === 0x0a
        );
    }
    if (ext === "pdf") {
        return buffer.subarray(0, 5).toString("ascii") === "%PDF-";
    }
    return false;
}

export async function POST(req: NextRequest) {
    try {
        // Rate limiting: maksimal 20 upload per 15 menit per IP
        try {
            await checkRateLimit("file-upload", 20, 15 * 60 * 1000, "Batas unggah file tercapai. Silakan coba lagi beberapa menit lagi.");
        } catch (err: any) {
            return NextResponse.json({ error: err.message }, { status: 429 });
        }

        const formData = await req.formData();
        const file = formData.get("file") as File;

        if (!file) {
            return NextResponse.json({ error: "File tidak ditemukan" }, { status: 400 });
        }

        // Validasi Ukuran (Max 5MB)
        const MAX_SIZE = 5 * 1024 * 1024;
        if (file.size > MAX_SIZE) {
            return NextResponse.json({ error: "Ukuran file terlalu besar (Maksimal 5MB)" }, { status: 400 });
        }

        // Validasi Tipe File
        const allowedTypes = ["image/jpeg", "image/png", "application/pdf"];
        if (!allowedTypes.includes(file.type)) {
            return NextResponse.json({ error: "Tipe file tidak didukung (Hanya JPG, PNG, PDF)" }, { status: 400 });
        }

        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        // Generate unique filename and validate strict extension
        const ext = file.name.split(".").pop()?.toLowerCase() || '';
        const allowedExts = ['jpg', 'jpeg', 'png', 'pdf'];
        
        if (!allowedExts.includes(ext)) {
            return NextResponse.json({ error: "Ekstensi file tidak didukung" }, { status: 400 });
        }

        if (!hasValidMagicBytes(buffer, ext)) {
            return NextResponse.json({ error: "Isi file tidak sesuai dengan format JPG, PNG, atau PDF" }, { status: 400 });
        }

        const filename = `${nanoid()}.${ext}`;
        const uploadDir = join(process.cwd(), "uploads");
        
        // Buat folder uploads jika belum ada
        if (!existsSync(uploadDir)) {
            await mkdir(uploadDir, { recursive: true });
        }

        const path = join(uploadDir, filename);

        await writeFile(path, buffer);
        console.log(`File uploaded to: ${path}`);

        return NextResponse.json({
            success: true,
            url: `/api/uploads/${filename}`,
            name: file.name,
            size: file.size,
            type: file.type
        });
    } catch (error) {
        console.error("Upload error:", error);
        return NextResponse.json({ error: "Gagal mengunggah file" }, { status: 500 });
    }
}
