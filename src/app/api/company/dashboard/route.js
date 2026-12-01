import { NextResponse } from 'next/server';
import { prisma, requireRole } from '@/components/db';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const { error, session } = await requireRole(['ADMIN', 'COMPANY', 'REVIEWER'], request);
  if (error) return error;

  if (session.role !== 'ADMIN' && !session.companyId) {
    return NextResponse.json({ error: 'Forbidden: No company linked to this account.' }, { status: 403 });
  }

  try {
    const companyWhere = session.role === 'ADMIN' && !session.companyId
      ? {}
      : { companyId: session.companyId };

    const [
      totalCandidates,
      activeCandidates,
      activeReviewers,
      interviews,
      openFlags,
    ] = await Promise.all([
      prisma.candidateProfile.count({ where: companyWhere }),
      prisma.candidateProfile.count({ where: { ...companyWhere, status: 'ACTIVE' } }),
      prisma.reviewerProfile.count({ where: { ...companyWhere, status: 'ACTIVE' } }),
      prisma.interview.findMany({
        where: companyWhere,
        include: {
          candidate: { include: { user: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: 50,
      }),
      prisma.proctoringFlag.findMany({
        where: {
          resolved: false,
          interview: companyWhere,
        },
        include: {
          interview: {
            include: {
              candidate: { include: { user: true } },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
    ]);

    const runningInterviews = interviews.filter((i) => i.status === 'RUNNING');
    const pendingInterviews = interviews.filter((i) => i.status === 'PENDING');
    const completedInterviews = interviews.filter((i) => i.status === 'COMPLETED');
    const terminatedInterviews = interviews.filter((i) => i.status === 'TERMINATED');

    const scored = completedInterviews.filter((i) => typeof i.score === 'number');
    const strongHireCount = scored.filter((i) => i.score >= 85).length;
    const technicalPassCount = scored.filter((i) => i.score >= 70 && i.score < 85).length;
    const needsReviewCount = scored.filter((i) => i.score >= 50 && i.score < 70).length;
    const belowThresholdCount = scored.filter((i) => i.score < 50).length;

    return NextResponse.json({
      stats: {
        totalCandidates,
        activeCandidates,
        activeReviewers,
        totalInterviews: interviews.length,
        runningCount: runningInterviews.length,
        pendingCount: pendingInterviews.length,
        completedCount: completedInterviews.length,
        terminatedCount: terminatedInterviews.length,
        openFlagsCount: openFlags.length,
      },
      scoreDistribution: {
        strongHireCount,
        technicalPassCount,
        needsReviewCount,
        belowThresholdCount,
        totalScored: scored.length,
      },
      upcomingSessions: [...runningInterviews, ...pendingInterviews].slice(0, 6).map((i) => ({
        id: i.id,
        interviewCode: i.interviewCode,
        name: i.name,
        position: i.position,
        status: i.status.toLowerCase(),
        date: i.scheduledDate,
        time: i.scheduledTime,
        duration: i.durationMinutes,
        candidateName: i.candidate
          ? `${i.candidate.user.firstName} ${i.candidate.user.lastName}`
          : 'Unassigned',
      })),
      openFlags: openFlags.map((f) => ({
        id: f.id,
        interviewId: f.interviewId,
        interviewCode: f.interview.interviewCode,
        flagType: f.flagType,
        severity: f.severity,
        description: f.description,
        candidateName: f.interview.candidate
          ? `${f.interview.candidate.user.firstName} ${f.interview.candidate.user.lastName}`
          : 'Unknown',
        candidateAvatar:
          f.interview.candidate?.user?.avatarUrl || '/candidate-profile/default.svg',
        createdAt: f.createdAt.toISOString(),
      })),
    });
  } catch (err) {
    console.error('GET /api/company/dashboard error:', err);
    return NextResponse.json({ error: 'Failed to load dashboard metrics.' }, { status: 500 });
  }
}
