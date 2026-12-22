import crypto from "crypto";

const LEGACY_ALGORITHM = "aes-256-cbc";
const GCM_ALGORITHM = "aes-256-gcm";
const ENCRYPTION_KEY_RAW = process.env.ENCRYPTION_KEY;

if (!ENCRYPTION_KEY_RAW && process.env.NODE_ENV === "production") {
    throw new Error("ENCRYPTION_KEY wajib disetel pada environment production.");
}

// Pastikan Key selalu berukuran 32 bytes (256 bits) dengan men-hash key mentah menggunakan SHA-256
const KEY = crypto
    .createHash("sha256")
    .update(ENCRYPTION_KEY_RAW || "dev-only-sipadu-encryption-key")
    .digest();
const CBC_IV_LENGTH = 16;
const GCM_IV_LENGTH = 12;

/**
 * Melakukan enkripsi teks menggunakan AES-256-GCM (authenticated encryption).
 * @param text Teks biasa
 * @returns Teks terenkripsi dengan format gcm:iv:authTag:ciphertext (hex)
 */
export function encrypt(text: string): string {
    if (!text) return "";
    const iv = crypto.randomBytes(GCM_IV_LENGTH);
    const cipher = crypto.createCipheriv(GCM_ALGORITHM, KEY, iv);
    let encrypted = cipher.update(text, "utf8", "hex");
    encrypted += cipher.final("hex");
    const authTag = cipher.getAuthTag();

    return `gcm:${iv.toString("hex")}:${authTag.toString("hex")}:${encrypted}`;
}

/**
 * Melakukan dekripsi teks terenkripsi AES-256-GCM (baru) maupun AES-256-CBC (legacy).
 * Kompatibel penuh dengan data lama berformat iv:ciphertext.
 */
export function decrypt(encryptedText: string): string {
    if (!encryptedText) return "";
    try {
        const parts = encryptedText.split(":");

        // Format baru: gcm:iv:authTag:ciphertext
        if (parts.length === 4 && parts[0] === "gcm") {
            const iv = Buffer.from(parts[1], "hex");
            const authTag = Buffer.from(parts[2], "hex");
            const encrypted = parts[3];
            const decipher = crypto.createDecipheriv(GCM_ALGORITHM, KEY, iv);
            decipher.setAuthTag(authTag);
            let decrypted = decipher.update(encrypted, "hex", "utf8");
            decrypted += decipher.final("utf8");
            return decrypted;
        }

        // Format legacy: iv:ciphertext (AES-256-CBC)
        if (parts.length === 2 && parts[0].length === CBC_IV_LENGTH * 2) {
            const iv = Buffer.from(parts[0], "hex");
            const encrypted = parts[1];
            const decipher = crypto.createDecipheriv(LEGACY_ALGORITHM, KEY, iv);
            let decrypted = decipher.update(encrypted, "hex", "utf8");
            decrypted += decipher.final("utf8");
            return decrypted;
        }

        // Data plain text lama sebelum enkripsi
        return encryptedText;
    } catch {
        return encryptedText;
    }
}
