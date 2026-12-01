import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { prisma, requireRole, parseScheduledTimestamp } from '@/components/db';

function assertInterviewAccess(session, interview) {
  if (session.role === 'ADMIN') return null;

  if (session.role === 'CANDIDATE') {
    if (interview.candidateId !== session.candidateProfile?.id) {
      return NextResponse.json(
        { error: 'Forbidden: You are not assigned to this interview session.' },
        { status: 403 }
      );
    }
    return null;
  }

  if (interview.companyId !== session.companyId) {
    return NextResponse.json(
      { error: 'Forbidden: This interview belongs to a different company.' },
      { status: 403 }
    );
  }
  return null;
}

async function findInterviewByIdOrCode(idOrCode) {
  return prisma.interview.findFirst({
    where: {
      OR: [{ id: idOrCode }, { interviewCode: idOrCode }],
    },
    include: {
      company: { select: { id: true, name: true, logoUrl: true } },
      candidate: {
        include: {
          user: { select: { id: true, firstName: true, lastName: true, email: true } },
        },
      },
      questions: { orderBy: { orderIndex: 'asc' } },
      flags: { orderBy: { createdAt: 'desc' } },
    },
  });
}

export async function GET(request, { params }) {
  const { error, session } = await requireRole(
    ['ADMIN', 'COMPANY', 'REVIEWER', 'CANDIDATE'],
    request
  );
  if (error) return error;

  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const token = searchParams.get('token');

    const interview = await findInterviewByIdOrCode(id);
    if (!interview) {
      return NextResponse.json({ error: 'Interview session not found.' }, { status: 404 });
    }

    const accessErr = assertInterviewAccess(session, interview);
    if (accessErr) return accessErr;

    if (token && interview.accessToken !== token) {
      return NextResponse.json({ error: 'Invalid interview access token.' }, { status: 403 });
    }

    return NextResponse.json({ interview });
  } catch (err) {
    console.error('GET /api/interview/[id] error:', err);
    return NextResponse.json({ error: 'Failed to load interview session.' }, { status: 500 });
  }
}

export async function POST(request, { params }) {
  const { error, session } = await requireRole(
    ['ADMIN', 'COMPANY', 'REVIEWER', 'CANDIDATE'],
    request
  );
  if (error) return error;

  try {
    const { id } = await params;
    const body = await request.json();
    const { action, token } = body;

    const interview = await findInterviewByIdOrCode(id);
    if (!interview) {
      return NextResponse.json({ error: 'Interview session not found.' }, { status: 404 });
    }

    const accessErr = assertInterviewAccess(session, interview);
    if (accessErr) return accessErr;

    if (token && interview.accessToken !== token) {
      return NextResponse.json({ error: 'Invalid interview access token.' }, { status: 403 });
    }

    // 1. Save Identity Card & Room 360° Scan verification captures
    if (action === 'verify') {
      const updated = await prisma.interview.update({
        where: { id: interview.id },
        data: {
          idCardCaptureUrl: body.idCardCaptureUrl || interview.idCardCaptureUrl,
          roomScanCaptureUrl: body.roomScanCaptureUrl || interview.roomScanCaptureUrl,
          proctoringSummary: 'Identity Card & 360° Room Environment Verified',
        },
      });
      return NextResponse.json({ verified: true, interview: updated });
    }

    // 2. Desktop C++ Lockdown Client HMAC Handshake
    if (action === 'desktop_handshake') {
      const { platform, clientSignature, timestamp } = body;
      const secret = process.env.DESKTOP_APP_SECRET || 'hirevision-desktop-lockdown-hmac-secret-2026';
      const expected = crypto
        .createHmac('sha256', secret)
        .update(`${interview.interviewCode}:${timestamp}`)
        .digest('hex');

      const verified = clientSignature === expected;
      if (!verified) {
        return NextResponse.json({ error: 'Desktop client signature mismatch.' }, { status: 403 });
      }

      const updated = await prisma.interview.update({
        where: { id: interview.id },
        data: {
          desktopAppVerified: true,
          desktopClientPlatform: platform || 'unknown',
        },
      });
      return NextResponse.json({ desktopVerified: true, interview: updated });
    }

    // 3. Start Interview (Fullscreen Locked + Scheduled Date/Time Restriction)
    if (action === 'start') {
      if (interview.status === 'COMPLETED' || interview.status === 'TERMINATED') {
        return NextResponse.json(
          { error: `Interview has already ended (${interview.status}).` },
          { status: 409 }
        );
      }

      if (interview.requireDesktopApp && !interview.desktopAppVerified && !body.desktopClient) {
        return NextResponse.json(
          {
            error:
              'This interview requires the HireVision C++ Desktop Lockdown App. Please download, install, and launch it from the desktop client.',
          },
          { status: 403 }
        );
      }

      const scheduledStart = parseScheduledTimestamp(
        interview.scheduledDate,
        interview.scheduledTime
      );
      if (scheduledStart && Date.now() < scheduledStart.getTime()) {
        return NextResponse.json(
          {
            error: `Interview cannot be started before its scheduled time (${interview.scheduledDate} at ${interview.scheduledTime}).`,
            scheduledStartAt: scheduledStart.toISOString(),
          },
          { status: 403 }
        );
      }

      const updated = await prisma.interview.update({
        where: { id: interview.id },
        data: {
          status: 'RUNNING',
          startedAt: new Date(),
          proctoringSummary: 'Fullscreen Locked • Live Motion & Audio Monitoring Active',
        },
      });

      await prisma.notification.create({
        data: {
          companyId: interview.companyId,
          title: 'AI Interview Started',
          description: `${interview.candidate.user.firstName} ${interview.candidate.user.lastName} started "${interview.name}".`,
          category: 'AI_SESSIONS',
          icon: 'solar:videocamera-record-bold',
          actionUrl: '/company/interview',
        },
      });

      return NextResponse.json({ started: true, interview: updated });
    }

    // 4. Proctoring Flag / Auto-Termination (Fullscreen exit, False motion, Copy/Paste attempt)
    if (action === 'flag') {
      const {
        flagType = 'FALSE_MOTION',
        severity = 'HIGH',
        timestampSec = 0,
        description = 'Proctoring anomaly detected.',
        terminate = false,
      } = body;

      const flag = await prisma.proctoringFlag.create({
        data: {
          interviewId: interview.id,
          flagType,
          severity: terminate ? 'CRITICAL' : severity,
          timestampSec: Number(timestampSec || 0),
          description,
        },
      });

      let updatedInterview = interview;
      if (terminate) {
        updatedInterview = await prisma.interview.update({
          where: { id: interview.id },
          data: {
            status: 'TERMINATED',
            endedAt: new Date(),
            terminationReason: description,
            proctoringSummary: `TERMINATED: ${description}`,
            integrityTrustScore: 0,
          },
        });

        // Auto-disable candidate profile if configured
        if (interview.autoDisableAfterTest) {
          await prisma.$transaction([
            prisma.candidateProfile.update({
              where: { id: interview.candidateId },
              data: { status: 'DISABLED', disabledAt: new Date() },
            }),
            prisma.user.update({
              where: { id: interview.candidate.userId },
              data: { status: 'DISABLED' },
            }),
          ]);
        }

        await prisma.notification.create({
          data: {
            companyId: interview.companyId,
            title: 'Interview Auto-Terminated (Proctoring Violation)',
            description: `${interview.candidate.user.firstName} ${interview.candidate.user.lastName} — ${description}`,
            category: 'PROCTORING',
            icon: 'solar:shield-warning-bold',
            actionUrl: '/company/interview',
          },
        });
      }

      return NextResponse.json({ flag, terminated: terminate, interview: updatedInterview });
    }

    // 5. Submit Answers & Complete Interview
    if (action === 'submit') {
      const answers = Array.isArray(body.answers) ? body.answers : [];

      for (const ans of answers) {
        if (ans.questionId) {
          await prisma.interviewQuestion.update({
            where: { id: ans.questionId },
            data: {
              candidateAnswer: ans.candidateAnswer || null,
              audioTranscript: ans.audioTranscript || null,
              answeredAt: new Date(),
            },
          });
        }
      }

      const flagCount = await prisma.proctoringFlag.count({
        where: { interviewId: interview.id },
      });
      const trustScore = Math.max(50, 100 - flagCount * 8.5);
      const answeredCount = answers.filter(
        (a) => (a.candidateAnswer && a.candidateAnswer.trim()) || (a.audioTranscript && a.audioTranscript.trim())
      ).length;
      const totalQ = Math.max(1, interview.questions.length);
      const computedScore = Math.min(100, Math.round((answeredCount / totalQ) * 100));

      const updatedInterview = await prisma.interview.update({
        where: { id: interview.id },
        data: {
          status: 'COMPLETED',
          endedAt: new Date(),
          score: computedScore,
          integrityTrustScore: trustScore,
          proctoringSummary:
            flagCount === 0
              ? 'Clean Verification • Ready for Reviewer Certification'
              : `${flagCount} Proctoring Flag(s) Logged • Pending Reviewer Inspection`,
        },
      });

      // Automatically disable candidate profile if company enabled autoDisableAfterTest
      if (interview.autoDisableAfterTest) {
        await prisma.$transaction([
          prisma.candidateProfile.update({
            where: { id: interview.candidateId },
            data: { status: 'DISABLED', disabledAt: new Date() },
          }),
          prisma.user.update({
            where: { id: interview.candidate.userId },
            data: { status: 'DISABLED' },
          }),
        ]);
      }

      await prisma.notification.create({
        data: {
          companyId: interview.companyId,
          title: 'AI Interview Completed',
          description: `${interview.candidate.user.firstName} ${interview.candidate.user.lastName} completed "${interview.name}" (Trust Index: ${trustScore.toFixed(1)}%).`,
          category: 'AI_SESSIONS',
          icon: 'solar:diploma-verified-bold',
          actionUrl: '/company/interview',
        },
      });

      return NextResponse.json({ completed: true, interview: updatedInterview });
    }

    return NextResponse.json({ error: 'Unsupported interview action.' }, { status: 400 });
  } catch (err) {
    console.error('POST /api/interview/[id] error:', err);
    return NextResponse.json({ error: 'Interview lifecycle action failed.' }, { status: 500 });
  }
}
