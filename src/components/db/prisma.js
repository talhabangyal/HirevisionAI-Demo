import fs from 'fs';
import path from 'path';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';

const globalForPrisma = globalThis;

function resolveDatabaseUrl() {
  if (process.env.NODE_ENV !== 'production') {
    try {
      const envPath = path.join(process.cwd(), '.env');
      if (fs.existsSync(envPath)) {
        const content = fs.readFileSync(envPath, 'utf8');
        const match = content.match(/^\s*DATABASE_URL\s*=\s*["']?([^"'\r\n]+)["']?/m);
        if (match && match[1]) {
          return match[1].trim();
        }
      }
    } catch {
      // Fallback to process.env
    }
  }
  return process.env.DATABASE_URL;
}

function getPrismaClient() {
  const currentUrl = resolveDatabaseUrl();

  if (globalForPrisma.prisma && globalForPrisma.prismaUrl === currentUrl) {
    return globalForPrisma.prisma;
  }

  if (globalForPrisma.prisma && globalForPrisma.prismaUrl !== currentUrl) {
    globalForPrisma.prisma.$disconnect().catch(() => {});
  }
  if (globalForPrisma.pgPool && globalForPrisma.prismaUrl !== currentUrl) {
    globalForPrisma.pgPool.end().catch(() => {});
  }

  const pool = new pg.Pool({ connectionString: currentUrl });
  const adapter = new PrismaPg(pool);

  const client = new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  });

  if (process.env.NODE_ENV !== 'production') {
    globalForPrisma.pgPool = pool;
    globalForPrisma.prisma = client;
    globalForPrisma.prismaUrl = currentUrl;
  }

  return client;
}

export const prisma = new Proxy(
  {},
  {
    get(_target, prop) {
      const client = getPrismaClient();
      const value = client[prop];
      return typeof value === 'function' ? value.bind(client) : value;
    },
  }
);

export default prisma;
