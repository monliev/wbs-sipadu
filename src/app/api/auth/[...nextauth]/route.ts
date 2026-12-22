import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { prisma } from "@/lib/prisma";
import { compare } from "bcryptjs";
import { loginSchema } from "@/lib/validations/auth";
import { writeAuditLog } from "@/lib/audit";

export const authOptions = {
    providers: [
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
        }),
        CredentialsProvider({
            name: "Credentials",
            credentials: {
                email: { label: "Email", type: "text" },
                password: { label: "Password", type: "password" },
                recaptchaToken: { label: "reCAPTCHA", type: "text" }
            },
            async authorize(credentials: any) {
                // Rate Limiting: Maksimal 5x percobaan login per 15 menit per IP
                const { checkRateLimit } = require("@/lib/rate-limit");
                await checkRateLimit("login-attempt", 5, 15 * 60 * 1000, "Terlalu banyak percobaan login gagal. Harap coba lagi dalam 15 menit.");

                // 1. Verifikasi Google reCAPTCHA di server-side jika diaktifkan
                const config = await prisma.pengaturan.findUnique({
                    where: { id: "system" }
                });

                if (config && config.is_recaptcha_active && config.recaptcha_secret_key) {
                    const token = credentials?.recaptchaToken;
                    if (!token) {
                        throw new Error("Verifikasi reCAPTCHA wajib dicentang.");
                    }

                    try {
                        const verifyUrl = `https://www.google.com/recaptcha/api/siteverify`;
                        const verifyRes = await fetch(verifyUrl, {
                            method: "POST",
                            headers: { "Content-Type": "application/x-www-form-urlencoded" },
                            body: new URLSearchParams({
                                secret: config.recaptcha_secret_key,
                                response: token,
                            }),
                        });
                        const verifyJSON = await verifyRes.json();

                        if (!verifyJSON.success) {
                            throw new Error("Otorisasi bot terdeteksi: reCAPTCHA tidak valid.");
                        }
                    } catch (error: any) {
                        throw new Error(error.message || "Gagal memproses verifikasi reCAPTCHA.");
                    }
                }

                const validated = loginSchema.safeParse(credentials);
                if (!validated.success) return null;

                const { email, password } = validated.data;

                const user = await prisma.user.findUnique({
                    where: { email: email.trim() }
                });

                if (!user || !user.password || !user.is_aktif) {
                    await writeAuditLog({
                        action: "LOGIN_FAILED",
                        entity: "user",
                        userEmail: email.trim(),
                        details: { reason: "user_not_found_or_inactive" },
                    });
                    return null;
                }

                const isPasswordValid = await compare(password, user.password);

                if (!isPasswordValid) {
                    await writeAuditLog({
                        action: "LOGIN_FAILED",
                        entity: "user",
                        entityId: user.id,
                        userEmail: user.email,
                        userRole: user.role,
                        details: { reason: "invalid_password" },
                    });
                    return null;
                }

                await writeAuditLog({
                    action: "LOGIN_SUCCESS",
                    entity: "user",
                    entityId: user.id,
                    userId: user.id,
                    userEmail: user.email,
                    userRole: user.role,
                    details: { provider: "credentials" },
                });

                return {
                    id: user.id,
                    name: user.nama,
                    email: user.email,
                    role: user.role,
                    opd_id: user.opd_id,
                };
            }
        })
    ],
    callbacks: {
        async signIn({ user, account, profile }: any) {
            if (account.provider === "google") {
                // Auto-register or link Google user
                const existingUser = await prisma.user.findUnique({
                    where: { email: user.email }
                });

                if (!existingUser) {
                    // Optional: Create new user if not exists
                    await prisma.user.create({
                        data: {
                            nama: user.name,
                            email: user.email,
                            no_hp: "0", // Placeholder
                            provider: "google",
                            role: "masyarakat",
                        }
                    });
                }
            }
            return true;
        },
        async jwt({ token, user, account }: any) {
            if (user) {
                // For Credentials provider, `user` is already our DB object.
                // For Google, `user` is Google's profile, so we MUST fetch from our DB.
                const dbUser = await prisma.user.findUnique({
                    where: { email: user.email }
                });

                if (dbUser) {
                    token.id = dbUser.id;
                    token.role = dbUser.role;
                    token.opd_id = dbUser.opd_id;
                } else {
                    token.id = user.id;
                    token.role = user.role; // Default fallback
                    token.opd_id = user.opd_id;
                }
            }
            return token;
        },
        async session({ session, token }: any) {
            if (session.user) {
                (session.user as any).role = token.role;
                (session.user as any).id = token.id;
                (session.user as any).opd_id = token.opd_id;
            }
            return session;
        }
    },
    pages: {
        signIn: "/auth/login",
    },
    useSecureCookies: process.env.NODE_ENV === "production",
    session: {
        strategy: "jwt" as const,
        maxAge: 30 * 60, // Sesi kadaluarsa setelah 30 menit tidak aktif (Auto Logout)
    },
    secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
