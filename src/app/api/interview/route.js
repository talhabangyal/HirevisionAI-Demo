import { NextResponse } from 'next/server';
import { prisma, requireRole, parseScheduledTimestamp } from '@/components/db';

function attachScheduleMeta(interview) {
  if (!interview) return null;
  const scheduledStart = parseScheduledTimestamp(
    interview.scheduledDate,
    interview.scheduledTime
  );
  return {
    ...interview,
    scheduledStartAt: scheduledStart ? scheduledStart.toISOString() : null,
  };
}

/**
 * Candidate / Portal Interview Lookup API (Strictly requires backend-verified JWT):
 * - Lookup by ?code=int-... or ?token=<accessToken> (scoped to candidate ownership or company tenancy)
 * - Or returns the authenticated CANDIDATE's assigned interviews linked to their company
 */
export async function GET(request) {
  const { error, session } = await requireRole(
    ['ADMIN', 'COMPANY', 'REVIEWER', 'CANDIDATE'],
    request
  );
  if (error) return error;

  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get('code')?.trim();
    const token = searchParams.get('token')?.trim();

    if (code || token) {
      const interview = await prisma.interview.findFirst({
        where: code ? { interviewCode: code } : { accessToken: token },
        include: {
          company: { select: { id: true, name: true, logoUrl: true, desktopIconUrl: true } },
          candidate: {
            include: { user: { select: { firstName: true, lastName: true, email: true } } },
          },
          questions: { orderBy: { orderIndex: 'asc' } },
        },
      });

      if (!interview) {
        return NextResponse.json(
          { error: 'Interview session not found. Check your interview code or invitation link.' },
          { status: 404 }
        );
      }

      // Enforce ownership / multi-tenant isolation
      if (
        session.role === 'CANDIDATE' &&
        interview.candidateId !== session.candidateProfile?.id
      ) {
        return NextResponse.json(
          { error: 'Forbidden: This interview is assigned to a different candidate.' },
          { status: 403 }
        );
      }

      if (
        (session.role === 'COMPANY' || session.role === 'REVIEWER') &&
        interview.companyId !== session.companyId
      ) {
        return NextResponse.json(
          { error: 'Forbidden: This interview belongs to another company.' },
          { status: 403 }
        );
      }

      return NextResponse.json({ interview: attachScheduleMeta(interview) });
    }

    if (session.role === 'CANDIDATE' && session.candidateProfile) {
      const interviews = await prisma.interview.findMany({
        where: { candidateId: session.candidateProfile.id },
        include: {
          company: { select: { id: true, name: true, logoUrl: true, desktopIconUrl: true } },
          questions: { orderBy: { orderIndex: 'asc' } },
        },
        orderBy: { createdAt: 'desc' },
      });
      return NextResponse.json({ interviews: interviews.map(attachScheduleMeta) });
    }

    if ((session.role === 'COMPANY' || session.role === 'REVIEWER') && session.companyId) {
      const interviews = await prisma.interview.findMany({
        where: { companyId: session.companyId },
        include: {
          company: { select: { id: true, name: true, logoUrl: true, desktopIconUrl: true } },
          questions: { orderBy: { orderIndex: 'asc' } },
        },
        orderBy: { createdAt: 'desc' },
        take: 25,
      });
      return NextResponse.json({ interviews: interviews.map(attachScheduleMeta) });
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
