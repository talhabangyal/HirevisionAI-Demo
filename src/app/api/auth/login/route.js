import { NextResponse } from 'next/server';
import {
  prisma,
  AUTH_COOKIE_NAME,
  hashPassword,
  verifyPassword,
  signAuthToken,
  sanitizeUser,
} from '@/components/db';

export async function POST(request) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email?.trim() || !password) {
      return NextResponse.json(
        { error: 'Email and password are required.' },
        { status: 400 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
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
        passwordHash: true,
        createdAt: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    if (user.status !== 'ACTIVE') {
      return NextResponse.json(
        { error: 'This account has been disabled or archived. Contact your administrator.' },
        { status: 403 }
      );
    }

    const isValid = await verifyPassword(password, user.passwordHash);
    if (!isValid) {
      return NextResponse.json(
        { error: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    const token = signAuthToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      companyId: user.companyId,
    });

    const redirectTo =
      user.role === 'CANDIDATE' ? '/interview' : '/company/dashboard';

    // Update lastLoginAt (and transparently upgrade legacy cost-12 hashes to cost-10)
    // without blocking the login response.
    const needsRehash =
      typeof user.passwordHash === 'string' &&
      (user.passwordHash.startsWith('$2b$12$') || user.passwordHash.startsWith('$2a$12$'));

    if (needsRehash) {
      hashPassword(password)
        .then((newHash) =>
          prisma.user.update({
            where: { id: user.id },
            data: { lastLoginAt: new Date(), passwordHash: newHash },
          })
        )
        .catch(() => {});
    } else {
      prisma.user
        .update({
          where: { id: user.id },
          data: { lastLoginAt: new Date() },
        })
        .catch(() => {});
    }

    const response = NextResponse.json({
      user: sanitizeUser(user),
      token,
      redirectTo,
    });

    response.cookies.set(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (err) {
    console.error('Login API error:', err);
    const detail =
      process.env.NODE_ENV !== 'production' && err?.message
        ? ` (${err.code || 'ERR'}: ${err.message.split('\n')[0]})`
        : '';
    return NextResponse.json(
      {
        error: `Authentication service error. Check PostgreSQL DATABASE_URL configuration.${detail}`,
      },
      { status: 500 }
    );
  }
}
