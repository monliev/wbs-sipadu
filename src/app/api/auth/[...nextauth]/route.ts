import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { prisma } from "@/lib/prisma";
import { compare } from "bcryptjs";
import { loginSchema } from "@/lib/validations/auth";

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
                password: { label: "Password", type: "password" }
            },
            async authorize(credentials) {
                const validated = loginSchema.safeParse(credentials);
                if (!validated.success) return null;

                const { email, password } = validated.data;

                const user = await prisma.user.findUnique({
                    where: { email: email.trim() }
                });

                if (!user || !user.password || !user.is_aktif) return null;

                const isPasswordValid = await compare(password, user.password);

                if (!isPasswordValid) return null;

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
    session: {
        strategy: "jwt" as const,
    },
    secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
