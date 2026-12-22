import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export async function getSession() {
    return await getServerSession(authOptions);
}

export async function requireAuth() {
    const session = await getSession();
    if (!session?.user) {
        throw new Error("Authentication required");
    }
    return session;
}

export async function requireRole(allowedRoles: Role[]) {
    const session = await requireAuth();
    const userId = (session.user as any).id;

    // Hardening: Always check DB for real-time role validation
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { role: true, is_aktif: true }
    });

    if (!user || !user.is_aktif || !allowedRoles.includes(user.role)) {
        throw new Error("Unauthorized: Insufficient permissions");
    }

    return session;
}

export async function requireAdmin() {
    return await requireRole(["petugas", "pimpinan", "asn"] as any);
}

export async function requirePimpinan() {
    return await requireRole(["pimpinan"] as any);
}

export async function requireStaff() {
    return await requireRole(["petugas", "pimpinan"] as any);
}

// Generate secure tracking token using HMAC-SHA256 and secret key
export function generateTrackingToken(kode: string, noHp: string): string {
    const crypto = require("crypto");
    const secret = process.env.NEXTAUTH_SECRET;
    if (!secret) {
        if (process.env.NODE_ENV === "production") {
            throw new Error("NEXTAUTH_SECRET wajib disetel pada environment production.");
        }
    }
    const effectiveSecret = secret || "dev-only-sipadu-tracking-secret";
    
    // Jika input noHp masih dalam bentuk terenkripsi (format iv:ciphertext), dekrip terlebih dahulu
    let rawNoHp = noHp;
    if (noHp.includes(":")) {
        const { decrypt } = require("./crypto");
        try {
            rawNoHp = decrypt(noHp);
        } catch (err) {
            console.error("Gagal mendekripsi noHp untuk token:", err);
        }
    }

    // Normalisasi nomor HP agar selalu seragam (berawalan 62)
    let cleanNoHp = rawNoHp.replace(/\D/g, "");
    if (cleanNoHp.startsWith("0")) {
        cleanNoHp = "62" + cleanNoHp.substring(1);
    }
    
    return crypto
        .createHmac("sha256", effectiveSecret)
        .update(`${kode}:${cleanNoHp}`)
        .digest("hex");
}

// Verify if the tracking token is valid
export function verifyTrackingToken(kode: string, noHp: string, token: string): boolean {
    if (!token) return false;
    const expectedToken = generateTrackingToken(kode, noHp);
    
    // Gunakan timingSafeEqual untuk menghindari timing attack
    const crypto = require("crypto");
    try {
        return crypto.timingSafeEqual(Buffer.from(token), Buffer.from(expectedToken));
    } catch {
        return false;
    }
}

