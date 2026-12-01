import { NextResponse } from 'next/server';
import { prisma, getAuthSession } from '@/components/db';

/**
 * Candidate Interview Lookup API:
 * - Lookup by ?code=int-... or ?token=<accessToken>
 * - Or if authenticated as CANDIDATE, returns their assigned interviews linked to their company
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get('code')?.trim();
    const token = searchParams.get('token')?.trim();

    if (code || token) {
      const interview = await prisma.interview.findFirst({
        where: code ? { interviewCode: code } : { accessToken: token },
        include: {
          company: { select: { id: true, name: true, logoUrl: true } },
          candidate: { include: { user: { select: { firstName: true, lastName: true, email: true } } } },
          questions: { orderBy: { orderIndex: 'asc' } },
        },
      });

      if (!interview) {
        return NextResponse.json(
          { error: 'Interview session not found. Check your interview code or invitation link.' },
          { status: 404 }
        );
      }

      return NextResponse.json({ interview });
    }

    const session = await getAuthSession(request);
    if (!session) {
      return NextResponse.json({ interviews: [] });
    }

    if (session.role === 'CANDIDATE' && session.candidateProfile) {
      const interviews = await prisma.interview.findMany({
        where: { candidateId: session.candidateProfile.id },
        include: {
          company: { select: { id: true, name: true, logoUrl: true } },
          questions: { orderBy: { orderIndex: 'asc' } },
        },
        orderBy: { createdAt: 'desc' },
      });
      return NextResponse.json({ interviews });
    }

    return NextResponse.json({ interviews: [] });
  } catch (err) {
    console.error('GET /api/interview error:', err);
    return NextResponse.json(
      { error: 'Unable to load interview session from database.' },
      { status: 500 }
    );
  }
}
