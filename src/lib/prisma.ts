import { PrismaClient } from "@prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import "dotenv/config";

declare global {
    var prisma: PrismaClient | undefined;
}

const adapterConfig = process.env.DATABASE_URL
    ? {
          connectionString: process.env.DATABASE_URL,
          connectionLimit: 5,
          allowPublicKeyRetrieval: true,
      }
    : {
          host: process.env.DATABASE_HOST || "localhost",
          port: Number(process.env.DATABASE_PORT) || 3306,
          user: process.env.DATABASE_USER,
          password: process.env.DATABASE_PASSWORD,
          database: process.env.DATABASE_NAME,
          connectionLimit: 5,
          allowPublicKeyRetrieval: true,
      };

const adapter = new PrismaMariaDb(adapterConfig);

export const prisma = global.prisma || new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") global.prisma = prisma;