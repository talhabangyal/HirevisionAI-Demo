import fs from 'fs';
import path from 'path';
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis;

function resolveDatabaseUrl() {
  // In development, check .env dynamically so updating DATABASE_URL works even before a manual server restart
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

  const client = new PrismaClient({
    ...(currentUrl ? { datasources: { db: { url: currentUrl } } } : {}),
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  });

  if (process.env.NODE_ENV !== 'production') {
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
