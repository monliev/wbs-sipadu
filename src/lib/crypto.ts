import crypto from "crypto";

const ALGORITHM = "aes-256-cbc";
const ENCRYPTION_KEY_RAW = process.env.ENCRYPTION_KEY || "default-sipadu-secret-key-32-chars-long";

// Pastikan Key selalu berukuran 32 bytes (256 bits) dengan men-hash key mentah menggunakan SHA-256
const KEY = crypto.createHash("sha256").update(ENCRYPTION_KEY_RAW).digest();
const IV_LENGTH = 16;

/**
 * Melakukan enkripsi teks menggunakan AES-256-CBC
 * @param text Teks biasa
 * @returns Teks terenkripsi dengan format iv:ciphertext dalam format hex
 */
export function encrypt(text: string): string {
    if (!text) return "";
    const iv = crypto.randomBytes(IV_LENGTH);
    const cipher = crypto.createCipheriv(ALGORITHM, KEY, iv);
    let encrypted = cipher.update(text, "utf8", "hex");
    encrypted += cipher.final("hex");
    
    return `${iv.toString("hex")}:${encrypted}`;
}

/**
 * Melakukan dekripsi teks terenkripsi AES-256-CBC
 * @param encryptedText Teks berformat iv:ciphertext
 * @returns Teks asli terdekripsi (atau teks input jika bukan format enkripsi / data lama)
 */
export function decrypt(encryptedText: string): string {
    if (!encryptedText) return "";
    try {
        const parts = encryptedText.split(":");
        if (parts.length !== 2) {
            // Jika format tidak sesuai (misalnya data lama sebelum dienkripsi), kembalikan aslinya
            return encryptedText;
        }
        
        const iv = Buffer.from(parts[0], "hex");
        const encrypted = parts[1];
        const decipher = crypto.createDecipheriv(ALGORITHM, KEY, iv);
        let decrypted = decipher.update(encrypted, "hex", "utf8");
        decrypted += decipher.final("utf8");
        
        return decrypted;
    } catch (err) {
        // Fallback jika terjadi error parsing (misal data plain text yang kebetulan berisi titik dua)
        return encryptedText;
    }
}
