import { NextResponse } from 'next/server';
import { getAuthSession, sanitizeUser } from '@/components/db';

export async function GET(request) {
  const session = await getAuthSession(request);
  if (!session) {
    return NextResponse.json({ authenticated: false, user: null }, { status: 401 });
  }

  return NextResponse.json({
    authenticated: true,
    user: sanitizeUser(session.user),
    role: session.role,
    companyId: session.companyId,
    company: session.company,
  });
}
