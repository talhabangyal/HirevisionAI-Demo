import { NextResponse } from 'next/server';
import {
  prisma,
  verifyPassword,
  signAuthToken,
  setAuthCookie,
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
      include: {
        company: true,
        candidateProfile: true,
        reviewerProfile: true,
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

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const token = signAuthToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      companyId: user.companyId,
    });

    await setAuthCookie(token);

    const redirectTo =
      user.role === 'CANDIDATE' ? '/interview' : '/company/dashboard';

    return NextResponse.json({
      user: sanitizeUser(user),
      token,
      redirectTo,
    });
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
