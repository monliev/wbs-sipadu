import { headers } from "next/headers";

const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

/**
 * Mendapatkan IP Address asli klien dari headers Next.js
 */
export async function getClientIp(): Promise<string> {
    try {
        const headersList = await headers();
        const forwardedFor = headersList.get("x-forwarded-for");
        if (forwardedFor) {
            return forwardedFor.split(",")[0].trim();
        }
        return headersList.get("x-real-ip") || "127.0.0.1";
    } catch {
        return "127.0.0.1";
    }
}

interface RateLimitResponse {
    success: boolean;
    limit: number;
    remaining: number;
    resetTime: number;
}

/**
 * Utilitas Rate Limiting berbasis memori.
 * @param action Nama aksi (contoh: 'login', 'create-report')
 * @param ip IP Address klien
 * @param limit Jumlah batas request maksimal
 * @param windowMs Jendela waktu dalam milidetik
 */
export function limitRate(action: string, ip: string, limit: number, windowMs: number): RateLimitResponse {
    const now = Date.now();
    const key = `${action}:${ip}`;
    const record = rateLimitMap.get(key);

    if (!record) {
        rateLimitMap.set(key, { count: 1, resetTime: now + windowMs });
        return { success: true, limit, remaining: limit - 1, resetTime: now + windowMs };
    }

    if (now > record.resetTime) {
        record.count = 1;
        record.resetTime = now + windowMs;
        return { success: true, limit, remaining: limit - 1, resetTime: record.resetTime };
    }

    if (record.count >= limit) {
        return { success: false, limit, remaining: 0, resetTime: record.resetTime };
    }

    record.count++;
    return { success: true, limit, remaining: limit - record.count, resetTime: record.resetTime };
}

/**
 * Helper untuk Server Actions agar langsung melempar error jika rate limit terlampaui.
 */
export async function checkRateLimit(action: string, limit: number, windowMs: number, customMessage?: string) {
    const ip = await getClientIp();
    const res = limitRate(action, ip, limit, windowMs);
    
    if (!res.success) {
        const waitMinutes = Math.ceil((res.resetTime - Date.now()) / 60000);
        throw new Error(
            customMessage || 
            `Batas permintaan terlampaui. Silakan tunggu sekitar ${waitMinutes} menit sebelum mencoba lagi.`
        );
    }
}
