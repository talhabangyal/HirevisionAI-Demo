import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { prisma, requireRole, sendEmail } from '@/components/db';
import { generateInterviewId } from '@/components/company/interviewUtils';

const PRODUCT_MAP_TO_ENUM = {
  'H-VOICE': 'H_VOICE',
  'H-SCREEN': 'H_SCREEN',
  'H-SHIELD': 'H_SHIELD',
  'H-ROUTE': 'H_ROUTE',
  H_VOICE: 'H_VOICE',
  H_SCREEN: 'H_SCREEN',
  H_SHIELD: 'H_SHIELD',
  H_ROUTE: 'H_ROUTE',
};

const ENUM_TO_PRODUCT_LABEL = {
  H_VOICE: 'H-VOICE',
  H_SCREEN: 'H-SCREEN',
  H_SHIELD: 'H-SHIELD',
  H_ROUTE: 'H-ROUTE',
};

const COMPLEXITY_TO_ENUM = {
  Easy: 'EASY',
  Medium: 'MEDIUM',
  'Complex / Difficult': 'COMPLEX',
  EASY: 'EASY',
  MEDIUM: 'MEDIUM',
  COMPLEX: 'COMPLEX',
};

const ENUM_TO_COMPLEXITY = {
  EASY: 'Easy',
  MEDIUM: 'Medium',
  COMPLEX: 'Complex / Difficult',
};

function buildInterviewQuestions(position, complexity, mode) {
  const qType = mode === 'WRITTEN' ? 'WRITTEN' : mode === 'HYBRID' ? 'VIDEO_AUDIO' : 'VIDEO_AUDIO';
  const promptsByComplexity = {
    EASY: [
      `Introduce yourself and describe your core practical experience as a ${position}.`,
      `Explain a recent project you contributed to for a ${position} role and what technical challenge you resolved.`,
      `How do you structure testing, documentation, and communication within a collaborative engineering or talent team?`,
    ],
    MEDIUM: [
      `Walk through the architecture of a production system you built or managed as a ${position}, detailing key trade-offs.`,
      `Describe a time you diagnosed a subtle bottleneck, performance regression, or process failure. How did you isolate root cause?`,
      `Design a fault-tolerant workflow for handling high-volume real-time requests in your ${position} domain.`,
      `Write or explain how you enforce reliability, security, and observability before shipping to production.`,
    ],
    COMPLEX: [
      `Design an end-to-end scalable architecture for a mission-critical ${position} workload operating under strict latency SLAs (<200ms p99).`,
      `Analyze failure modes, race conditions, and data consistency trade-offs in distributed deployments relevant to ${position}.`,
      `Provide a rigorous optimization plan to reduce compute cost by 40% while preserving accuracy and throughput.`,
      `Critique an adversarial edge case in your domain and detail defensive controls and recovery strategies.`,
    ],
  };

  const prompts = promptsByComplexity[complexity] || promptsByComplexity.MEDIUM;
  return prompts.map((prompt, index) => ({
    orderIndex: index + 1,
    prompt,
    questionType: mode === 'HYBRID' && index % 2 === 1 ? 'WRITTEN' : qType,
  }));
}

function formatInterviewRecord(rec) {
  return {
    id: rec.id,
    interviewCode: rec.interviewCode,
    accessToken: rec.accessToken,
    name: rec.name,
    position: rec.position,
    complexity: ENUM_TO_COMPLEXITY[rec.complexity] || 'Medium',
    date: rec.scheduledDate,
    time: rec.scheduledTime,
    duration: rec.durationMinutes,
    status: rec.status.toLowerCase(),
    mode: rec.mode,
    products: (rec.products || []).map((p) => ENUM_TO_PRODUCT_LABEL[p] || p),
    autoDisableAfterTest: rec.autoDisableAfterTest,
    requireDesktopApp: rec.requireDesktopApp,
    desktopAppVerified: rec.desktopAppVerified,
    score: rec.score,
    integrityTrustScore: rec.integrityTrustScore ? `${rec.integrityTrustScore.toFixed(1)}%` : null,
    terminationReason: rec.terminationReason,
    proctoringSummary: rec.proctoringSummary || 'Scheduled • Awaiting Candidate',
    startedAt: rec.startedAt ? rec.startedAt.toISOString() : null,
    endedAt: rec.endedAt ? rec.endedAt.toISOString() : null,
    createdAt: rec.createdAt.toISOString(),
    flagsCount: rec._count?.flags ?? (rec.flags ? rec.flags.length : 0),
    candidate: rec.candidate
      ? {
          id: rec.candidate.id,
          candidateCode: rec.candidate.candidateCode,
          firstName: rec.candidate.user.firstName,
          lastName: rec.candidate.user.lastName,
          email: rec.candidate.user.email,
          position: rec.candidate.position,
          profileImage: rec.candidate.user.avatarUrl || '/candidate-profile/default.svg',
        }
      : null,
  };
}

export async function GET(request) {
  const { error, session } = await requireRole(['ADMIN', 'COMPANY', 'REVIEWER'], request);
  if (error) return error;

  try {
    const where = session.role === 'ADMIN' && !session.companyId
      ? {}
      : { companyId: session.companyId };

    const records = await prisma.interview.findMany({
      where,
      include: {
        candidate: { include: { user: true } },
        _count: { select: { flags: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({
      interviews: records.map(formatInterviewRecord),
    });
  } catch (err) {
    console.error('GET /api/company/interviews error:', err);
    return NextResponse.json({ error: 'Failed to load interviews.' }, { status: 500 });
  }
}

export async function POST(request) {
  const { error, session } = await requireRole(['ADMIN', 'COMPANY', 'REVIEWER'], request);
  if (error) return error;

  if (!session.companyId) {
    return NextResponse.json(
      { error: 'Company context required to create interviews.' },
      { status: 400 }
    );
  }

  try {
    const body = await request.json();
    const {
      name,
      position,
      complexity = 'Medium',
      date,
      time,
      duration = 20,
      candidateIds = [],
      products = ['H-VOICE', 'H-SHIELD'],
      autoDisableAfterTest = true,
      requireDesktopApp = false,
      mode,
    } = body;

    if (!name?.trim() || !position?.trim() || !date || !time || !Array.isArray(candidateIds) || candidateIds.length === 0) {
      return NextResponse.json(
        { error: 'Interview name, post, date, time, and at least one candidate are required.' },
        { status: 400 }
      );
    }

    const enumProducts = products
      .map((p) => PRODUCT_MAP_TO_ENUM[p])
      .filter(Boolean);

    if (enumProducts.length === 0) {
      return NextResponse.json(
        { error: 'At least one valid HireVision AI product must be selected.' },
        { status: 400 }
      );
    }

    const enumComplexity = COMPLEXITY_TO_ENUM[complexity] || 'MEDIUM';

    // Determine interview mode automatically from selected products if not explicitly set
    let resolvedMode = mode;
    if (!resolvedMode) {
      const hasVoiceOrShield = enumProducts.includes('H_VOICE') || enumProducts.includes('H_SHIELD');
      const hasScreenOnly = enumProducts.includes('H_SCREEN') && !enumProducts.includes('H_VOICE');
      if (hasVoiceOrShield && enumProducts.includes('H_SCREEN')) {
        resolvedMode = 'HYBRID';
      } else if (hasScreenOnly) {
        resolvedMode = 'WRITTEN';
      } else {
        resolvedMode = 'VIDEO_AUDIO';
      }
    }

    const candidates = await prisma.candidateProfile.findMany({
      where: {
        id: { in: candidateIds },
        companyId: session.companyId,
        status: 'ACTIVE',
      },
      include: { user: true },
    });

    if (candidates.length === 0) {
      return NextResponse.json(
        { error: 'No active matching candidates found for this company.' },
        { status: 404 }
      );
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const createdInterviews = [];

    for (const cand of candidates) {
      const interviewCode = generateInterviewId(position);
      const accessToken = crypto.randomBytes(24).toString('hex');
      const questions = buildInterviewQuestions(position, enumComplexity, resolvedMode);

      const interview = await prisma.$transaction(async (tx) => {
        if (autoDisableAfterTest) {
          await tx.candidateProfile.update({
            where: { id: cand.id },
            data: {
              autoDisableAfterTest: true,
              autoDisablePeriod: 'Immediately After Test',
            },
          });
        }

        const created = await tx.interview.create({
          data: {
            interviewCode,
            companyId: session.companyId,
            candidateId: cand.id,
            createdById: session.userId,
            name: name.trim(),
            position: position.trim(),
            complexity: enumComplexity,
            scheduledDate: date,
            scheduledTime: time,
            durationMinutes: Number(duration),
            status: 'PENDING',
            products: enumProducts,
            mode: resolvedMode,
            autoDisableAfterTest: Boolean(autoDisableAfterTest),
            requireDesktopApp: Boolean(requireDesktopApp),
            accessToken,
            proctoringSummary: 'Scheduled • Invitation Dispatched',
            questions: {
              create: questions,
            },
          },
          include: {
            candidate: { include: { user: true } },
            _count: { select: { flags: true } },
          },
        });

        await tx.subscription.updateMany({
          where: { companyId: session.companyId },
          data: { usedInterviews: { increment: 1 } },
        });

        return created;
      });

      const interviewLink = `${appUrl}/interview/${interview.interviewCode}?token=${interview.accessToken}`;
      await sendEmail({
        to: cand.user.email,
        subject: `HireVision AI — Interview Invitation: ${interview.name}`,
        templateName: 'interview_invitation',
        text: `Hello ${cand.user.firstName}, your AI interview (${interview.interviewCode}) is scheduled for ${date} at ${time} (${duration} mins). Start link: ${interviewLink}`,
      });

      createdInterviews.push(formatInterviewRecord(interview));
    }

    await prisma.notification.create({
      data: {
        companyId: session.companyId,
        title: 'AI Interviews Scheduled',
        description: `${createdInterviews.length} interview session(s) created for ${position} (${complexity}).`,
        category: 'AI_SESSIONS',
        icon: 'solar:videocamera-record-bold',
        actionUrl: '/company/interview',
      },
    });

    return NextResponse.json({ interviews: createdInterviews }, { status: 201 });
  } catch (err) {
    console.error('POST /api/company/interviews error:', err);
    return NextResponse.json({ error: 'Failed to schedule interviews.' }, { status: 500 });
  }
}

export async function DELETE(request) {
  const { error, session } = await requireRole(['ADMIN', 'COMPANY'], request);
  if (error) return error;

  try {
    const body = await request.json();
    const ids = Array.isArray(body.ids) ? body.ids : [];
    if (ids.length === 0) {
      return NextResponse.json({ error: 'No interview IDs provided.' }, { status: 400 });
    }

    const result = await prisma.interview.deleteMany({
      where: {
        id: { in: ids },
        ...(session.role !== 'ADMIN' ? { companyId: session.companyId } : {}),
      },
    });

    return NextResponse.json({ deletedCount: result.count });
  } catch (err) {
    console.error('DELETE /api/company/interviews error:', err);
    return NextResponse.json({ error: 'Failed to delete interviews.' }, { status: 500 });
  }
}
