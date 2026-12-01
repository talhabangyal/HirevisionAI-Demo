import { NextResponse } from 'next/server';
import crypto from 'crypto';
import {
  prisma,
  requireRole,
  hashPassword,
  encryptCredential,
  decryptCredential,
  sendEmail,
} from '@/components/db';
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

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const { error, session } = await requireRole(['ADMIN', 'COMPANY', 'REVIEWER'], request);
  if (error) return error;

  if (session.role !== 'ADMIN' && !session.companyId) {
    return NextResponse.json({ error: 'Forbidden: No company linked to this account.' }, { status: 403 });
  }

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
  const { error, session } = await requireRole(['ADMIN', 'COMPANY', 'REVIEWER'], request, {
    includeCompany: true,
  });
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

      // Retrieve candidate's login password for invitation email (or issue & bcrypt-hash a fresh one)
      let candidatePlainPassword = decryptCredential(cand.encryptedPassword);
      let freshlyIssuedHash = null;
      let freshlyIssuedEnc = null;
      if (!candidatePlainPassword) {
        candidatePlainPassword = `HV-${crypto.randomBytes(4).toString('hex').toUpperCase()}!`;
        freshlyIssuedHash = await hashPassword(candidatePlainPassword);
        freshlyIssuedEnc = encryptCredential(candidatePlainPassword);
      }

      const interview = await prisma.$transaction(async (tx) => {
        if (freshlyIssuedHash) {
          await tx.user.update({
            where: { id: cand.userId },
            data: { passwordHash: freshlyIssuedHash },
          });
        }

        if (autoDisableAfterTest || freshlyIssuedEnc) {
          await tx.candidateProfile.update({
            where: { id: cand.id },
            data: {
              ...(autoDisableAfterTest
                ? {
                    autoDisableAfterTest: true,
                    autoDisablePeriod: 'Immediately After Test',
                  }
                : {}),
              ...(freshlyIssuedEnc ? { encryptedPassword: freshlyIssuedEnc } : {}),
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
            proctoringSummary: 'Scheduled • Credentials & Invitation Dispatched',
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

      const directLoginUrl = `${appUrl}/auth/login?mode=interview&code=${encodeURIComponent(interview.interviewCode)}&token=${encodeURIComponent(interview.accessToken)}`;
      const windowsDownloadUrl = `${appUrl}/api/desktop-download?platform=windows`;
      const macosDownloadUrl = `${appUrl}/api/desktop-download?platform=macos`;
      const linuxDownloadUrl = `${appUrl}/api/desktop-download?platform=linux`;
      const companyLabel = session.company?.name || 'HireVision AI Enterprise';

      const emailText = [
        `Hello ${cand.user.firstName} ${cand.user.lastName},`,
        '',
        `You have been invited by ${companyLabel} to complete your proctored AI interview.`,
        '',
        '--- INTERVIEW DETAILS ---',
        `Interview Title: ${interview.name}`,
        `Interview ID:    ${interview.interviewCode}`,
        `Position:        ${interview.position}`,
        `Scheduled Date:  ${date}`,
        `Scheduled Time:  ${time}`,
        `Duration:        ${duration} minutes`,
        '',
        '--- AUTHENTICATION CREDENTIALS ---',
        `Login Email:     ${cand.user.email}`,
        `Password:        ${candidatePlainPassword}`,
        '',
        '--- INTERVIEW PANEL DIRECT URL ---',
        directLoginUrl,
        '',
        '--- DESKTOP LOCKDOWN APPLICATION DOWNLOADS (Installable C++ Client) ---',
        `Windows Installer: ${windowsDownloadUrl}`,
        `macOS Installer:   ${macosDownloadUrl}`,
        `Linux Installer:   ${linuxDownloadUrl}`,
        '',
        'Note: Access to start the interview is locked until the scheduled date and time. A live countdown timer will be shown once you log in.',
      ].join('\n');

      const emailHtml = `
        <div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;color:#0f172a;background:#f4f7fc;padding:24px;border-radius:16px;">
          <div style="background:#ffffff;padding:28px;border-radius:14px;border:1px solid #e2e8f0;">
            <h2 style="color:#1646E5;margin:0 0 8px;">HireVision AI — Interview Invitation</h2>
            <p style="font-size:14px;color:#475569;margin:0 0 18px;">
              Hello <strong>${cand.user.firstName} ${cand.user.lastName}</strong>, you have been scheduled by <strong>${companyLabel}</strong> for your proctored AI interview.
            </p>
            <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin-bottom:16px;font-size:13px;">
              <p style="margin:4px 0;"><strong>Interview ID:</strong> <code style="color:#1646E5;font-weight:bold;">${interview.interviewCode}</code></p>
              <p style="margin:4px 0;"><strong>Session:</strong> ${interview.name} (${interview.position})</p>
              <p style="margin:4px 0;"><strong>Scheduled Date & Time:</strong> ${date} at ${time} (${duration} min)</p>
            </div>
            <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:12px;padding:16px;margin-bottom:18px;font-size:13px;">
              <p style="margin:0 0 6px;font-weight:bold;color:#1646E5;">Your Interview Login Credentials</p>
              <p style="margin:4px 0;"><strong>Email:</strong> ${cand.user.email}</p>
              <p style="margin:4px 0;"><strong>Password:</strong> <code>${candidatePlainPassword}</code></p>
            </div>
            <p style="margin:0 0 18px;">
              <a href="${directLoginUrl}" style="display:inline-block;background:#1646E5;color:#ffffff;text-decoration:none;font-weight:bold;padding:12px 22px;border-radius:10px;font-size:13px;">
                Open Interview Login Panel
              </a>
            </p>
            <div style="border-top:1px solid #e2e8f0;padding-top:14px;font-size:12px;color:#475569;">
              <p style="font-weight:bold;color:#0f172a;margin:0 0 8px;">Download & Install HireVision Desktop Lockdown App:</p>
              <p style="margin:4px 0;">• <a href="${windowsDownloadUrl}" style="color:#1646E5;">Download for Windows (.exe / PowerShell Installer)</a></p>
              <p style="margin:4px 0;">• <a href="${macosDownloadUrl}" style="color:#1646E5;">Download for macOS (.dmg / Installer)</a></p>
              <p style="margin:4px 0;">• <a href="${linuxDownloadUrl}" style="color:#1646E5;">Download for Linux (.deb / Installer)</a></p>
              <p style="margin:12px 0 0;color:#64748b;">You can sign in early to verify your schedule; the interview will unlock automatically once the countdown timer reaches your scheduled date and time.</p>
            </div>
          </div>
        </div>
      `;

      await sendEmail({
        to: cand.user.email,
        subject: `HireVision AI — Interview Invitation & Credentials (${interview.interviewCode})`,
        templateName: 'interview_invitation',
        text: emailText,
        html: emailHtml,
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
