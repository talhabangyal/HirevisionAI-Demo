import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import prisma from './prisma';

const JWT_SECRET =
  process.env.JWT_SECRET || 'hirevision-dev-fallback-secret-set-env-in-prod';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';
export const AUTH_COOKIE_NAME = 'hv_auth_token';

const BCRYPT_ROUNDS = 12;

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

export async function getAuthSession(request = null) {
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
      include: {
        company: true,
        candidateProfile: true,
        reviewerProfile: true,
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
      company: user.company,
      candidateProfile: user.candidateProfile,
      reviewerProfile: user.reviewerProfile,
      user,
    };
  } catch {
    return null;
  }
}

export async function requireRole(allowedRoles = [], request = null) {
  const session = await getAuthSession(request);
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
