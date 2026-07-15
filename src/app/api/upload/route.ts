import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { nanoid } from "nanoid";
import { existsSync } from "fs";

export async function POST(req: NextRequest) {
    try {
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
