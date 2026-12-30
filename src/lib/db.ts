import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

/**
 * In development the client is kept on globalThis so hot reloads don't open new
 * connection pools. It is keyed by the generated PrismaClient class: after a
 * migration + `prisma generate`, the reloaded module brings a new class and the
 * stale client (which would reject new columns/enum values) is replaced instead
 * of being reused until a manual restart.
 */
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient | null; prismaCtor?: unknown };

function createClient(): PrismaClient | null {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) return null;
  const adapter = new PrismaPg({ connectionString, connectionTimeoutMillis: 5000 });
  return new PrismaClient({ adapter });
}

function sharedClient(): PrismaClient | null {
  if (process.env.NODE_ENV === "production") return createClient();
  if (globalForPrisma.prismaCtor === PrismaClient && globalForPrisma.prisma !== undefined) return globalForPrisma.prisma;
  void globalForPrisma.prisma?.$disconnect().catch(() => {});
  globalForPrisma.prisma = createClient();
  globalForPrisma.prismaCtor = PrismaClient;
  return globalForPrisma.prisma;
}

/**
 * Shared Prisma client, or `null` when DATABASE_URL is not configured.
 * Callers must handle `null` by rendering empty states, never invented data.
 */
export const db: PrismaClient | null = sharedClient();
