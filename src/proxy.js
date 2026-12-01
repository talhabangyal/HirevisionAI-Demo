import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';

const AUTH_COOKIE_NAME = 'hv_auth_token';

function verifyJwtEdgeSafe(token) {
  if (!token) return null;
  const secret =
    process.env.JWT_SECRET || 'hirevision-dev-fallback-secret-set-env-in-prod';
  try {
    const decoded = jwt.verify(token, secret);
    if (!decoded || typeof decoded !== 'object' || !decoded.userId || !decoded.role) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

export function proxy(request) {
  const { pathname, search } = request.nextUrl;

  // Candidate interview login page is public so candidates can authenticate with email & password
  if (pathname === '/interview/login') {
    return NextResponse.next();
  }

  // Read token from HTTP-only cookie or Authorization: Bearer <jwt>
  let token = request.cookies.get(AUTH_COOKIE_NAME)?.value || null;
  if (!token) {
    const authHeader = request.headers.get('authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.slice(7).trim();
    }
  }

  const payload = verifyJwtEdgeSafe(token);
  const isApiRoute = pathname.startsWith('/api/');
  const isInterviewRoute =
    pathname === '/interview' || pathname.startsWith('/interview/');
  const isCompanyRoute =
    pathname === '/company' ||
    pathname.startsWith('/company/') ||
    pathname.startsWith('/api/company/') ||
    pathname === '/api/upload-company-avatar' ||
    pathname === '/api/upload-company-logo';

  // 1. Block unauthenticated or tampered/expired JWT tokens immediately
  if (!payload) {
    if (isApiRoute) {
      return NextResponse.json(
        { error: 'Unauthorized: Valid backend-verified JWT token is required.' },
        { status: 401 }
      );
    }

    const loginTarget = isInterviewRoute ? '/interview/login' : '/auth/login';
    const loginUrl = new URL(loginTarget, request.url);
    loginUrl.searchParams.set('next', `${pathname}${search}`);
    loginUrl.searchParams.set('reason', 'auth_required');
    const response = NextResponse.redirect(loginUrl);
    if (token) {
      response.cookies.delete(AUTH_COOKIE_NAME);
    }
    return response;
  }

  // 2. Role restriction: CANDIDATE accounts cannot enter the Company Panel
  if (isCompanyRoute && payload.role === 'CANDIDATE') {
    if (isApiRoute) {
      return NextResponse.json(
        { error: 'Forbidden: Candidate accounts cannot access the Company Panel.' },
        { status: 403 }
      );
    }
    return NextResponse.redirect(new URL('/interview', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/company',
    '/company/:path*',
    '/interview',
    '/interview/:path*',
    '/api/company/:path*',
    '/api/interview',
    '/api/interview/:path*',
    '/api/upload-company-avatar',
    '/api/upload-company-logo',
  ],
};
