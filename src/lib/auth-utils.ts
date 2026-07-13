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
