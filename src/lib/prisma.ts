import { PrismaClient } from "@prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import "dotenv/config";

declare global {
    var prisma: PrismaClient | undefined;
}

function buildAdapterConfig() {
    if (process.env.DATABASE_URL) {
        const parsed = new URL(process.env.DATABASE_URL);
        return {
            host: parsed.hostname || "localhost",
            port: Number(parsed.port) || 3306,
            user: decodeURIComponent(parsed.username || ""),
            password: decodeURIComponent(parsed.password || ""),
            database: parsed.pathname.replace(/^\//, ""),
            connectionLimit: 5,
            allowPublicKeyRetrieval: true,
        };
    }

    return {
        host: process.env.DATABASE_HOST || "localhost",
        port: Number(process.env.DATABASE_PORT) || 3306,
        user: process.env.DATABASE_USER,
        password: process.env.DATABASE_PASSWORD,
        database: process.env.DATABASE_NAME,
        connectionLimit: 5,
        allowPublicKeyRetrieval: true,
    };
}

const adapter = new PrismaMariaDb(buildAdapterConfig());

export const prisma = global.prisma || new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") global.prisma = prisma;