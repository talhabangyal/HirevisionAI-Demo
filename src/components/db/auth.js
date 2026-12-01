import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import prisma from './prisma';

const JWT_SECRET =
  process.env.JWT_SECRET || 'hirevision-dev-fallback-secret-set-env-in-prod';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';
export const AUTH_COOKIE_NAME = 'hv_auth_token';

const BCRYPT_ROUNDS = 10;

export async function hashPassword(plainPassword) {
  return bcrypt.hash(plainPassword, BCRYPT_ROUNDS);
}

export async function verifyPassword(plainPassword, passwordHash) {
  return bcrypt.compare(plainPassword, passwordHash);
}

export function signAuthToken(payload) {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });
}

export function verifyAuthToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

export async function setAuthCookie(token) {
  const cookieStore = await cookies();
  cookieStore.set(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
}

export async function clearAuthCookie() {
  const cookieStore = await cookies();
  cookieStore.set(AUTH_COOKIE_NAME, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
}

export async function getAuthSession(request = null, options = {}) {
  const { includeCompany = true, includeProfiles = false } = options;
  let token = null;

  if (request) {
    const authHeader = request.headers.get('authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.slice(7).trim();
    }
  }

  if (!token) {
    const cookieStore = await cookies();
    token = cookieStore.get(AUTH_COOKIE_NAME)?.value || null;
  }

  if (!token) return null;

  const decoded = verifyAuthToken(token);
  if (!decoded?.userId) return null;

  try {
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        avatarUrl: true,
        jobTitle: true,
        bio: true,
        role: true,
        status: true,
        companyId: true,
        createdAt: true,
        ...(includeCompany
          ? {
              company: {
                select: {
                  id: true,
                  name: true,
                  industry: true,
                  website: true,
                  department: true,
                  headquarters: true,
                  size: true,
                  logoUrl: true,
                  desktopIconUrl: true,
                  description: true,
                  billingEmail: true,
                },
              },
            }
          : {}),
        ...(includeProfiles
          ? {
              candidateProfile: true,
              reviewerProfile: true,
            }
          : {}),
      },
    });

    if (!user || user.status !== 'ACTIVE') return null;

    return {
      userId: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      companyId: user.companyId,
      company: user.company || null,
      candidateProfile: user.candidateProfile || null,
      reviewerProfile: user.reviewerProfile || null,
      user,
    };
  } catch {
    return null;
  }
}

export async function requireRole(allowedRoles = [], request = null, options = {}) {
  const session = await getAuthSession(request, {
    includeCompany: false,
    includeProfiles: allowedRoles.includes('CANDIDATE') || Boolean(options.includeProfiles),
    ...options,
  });
  if (!session) {
    return {
      error: NextResponse.json(
        { error: 'Authentication required. Please log in.' },
        { status: 401 }
      ),
      session: null,
    };
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(session.role)) {
    return {
      error: NextResponse.json(
        { error: 'Insufficient permissions for this resource.' },
        { status: 403 }
      ),
      session: null,
    };
  }

  return { error: null, session };
}

export function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash, passwordResetToken, passwordResetExpires, ...safe } = user;
  return safe;
}

function getCredentialKey() {
  return crypto.createHash('sha256').update(JWT_SECRET).digest();
}

export function encryptCredential(plainText) {
  if (!plainText) return null;
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', getCredentialKey(), iv);
  const encrypted = Buffer.concat([cipher.update(String(plainText), 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString('hex')}:${tag.toString('hex')}:${encrypted.toString('hex')}`;
}

export function decryptCredential(encoded) {
  if (!encoded || typeof encoded !== 'string') return null;
  try {
    const [ivHex, tagHex, dataHex] = encoded.split(':');
    if (!ivHex || !tagHex || !dataHex) return null;
    const decipher = crypto.createDecipheriv(
      'aes-256-gcm',
      getCredentialKey(),
      Buffer.from(ivHex, 'hex')
    );
    decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(dataHex, 'hex')),
      decipher.final(),
    ]);
    return decrypted.toString('utf8');
  } catch {
    return null;
  }
}

export function parseScheduledTimestamp(scheduledDate, scheduledTime) {
  if (!scheduledDate) return null;
  const timePart = scheduledTime && /^\d{1,2}:\d{2}/.test(scheduledTime.trim())
    ? scheduledTime.trim().slice(0, 5)
    : '00:00';

  if (/^\d{4}-\d{2}-\d{2}$/.test(scheduledDate.trim())) {
    const [y, m, d] = scheduledDate.trim().split('-').map(Number);
    const [hh, mm] = timePart.split(':').map(Number);
    const dt = new Date(y, m - 1, d, hh || 0, mm || 0, 0, 0);
    return Number.isNaN(dt.getTime()) ? null : dt;
  }

  const parsed = new Date(`${scheduledDate} ${scheduledTime || ''}`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}
