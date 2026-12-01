import { NextResponse } from 'next/server';
import { prisma, requireRole, hashPassword, encryptCredential, sendEmail } from '@/components/db';
import { generateCandidateId } from '@/components/company/candidateUtils';

const CANDIDATE_FAIR_USAGE_LIMIT = 1000;

function formatCandidateRecord(record) {
  return {
    id: record.id,
    candidateCode: record.candidateCode,
    userId: record.userId,
    companyId: record.companyId,
    firstName: record.user.firstName,
    lastName: record.user.lastName,
    email: record.user.email,
    phone: record.user.phone || '',
    profileImage: record.user.avatarUrl || '/candidate-profile/default.svg',
    position: record.position,
    autoDisablePeriod: record.autoDisablePeriod,
    autoDisableAfterTest: record.autoDisableAfterTest,
    status: record.status.toLowerCase(),
    createdAt: record.createdAt.toISOString(),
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

    const records = await prisma.candidateProfile.findMany({
      where,
      include: { user: true },
      orderBy: { createdAt: 'desc' },
    });

    const formatted = records.map(formatCandidateRecord);
    const activeCount = records.filter((r) => r.status === 'ACTIVE').length;

    return NextResponse.json({
      candidates: formatted,
      candidateQuota: {
        used: activeCount,
        fairUsageLimit: CANDIDATE_FAIR_USAGE_LIMIT,
        displayLimit: 'Unlimited',
      },
    });
  } catch (err) {
    console.error('GET /api/company/candidates error:', err);
    return NextResponse.json({ error: 'Failed to load candidates from database.' }, { status: 500 });
  }
}

export async function POST(request) {
  const { error, session } = await requireRole(['ADMIN', 'COMPANY', 'REVIEWER'], request);
  if (error) return error;

  if (!session.companyId) {
    return NextResponse.json(
      { error: 'Company association is required to create candidates.' },
      { status: 400 }
    );
  }

  try {
    let activeCandidatesCount = await prisma.candidateProfile.count({
      where: { companyId: session.companyId, status: 'ACTIVE' },
    });

    const body = await request.json();
    const items = Array.isArray(body.candidates) ? body.candidates : [body];
    const created = [];
    const errors = [];

    for (const item of items) {
      if (activeCandidatesCount >= CANDIDATE_FAIR_USAGE_LIMIT) {
        errors.push(
          `Fair Usage Policy limit (${CANDIDATE_FAIR_USAGE_LIMIT.toLocaleString()} active candidates) reached. Archive completed candidates to add more.`
        );
        break;
      }
      const {
        firstName,
        lastName,
        email,
        phone,
        position,
        profileImage,
        password,
        autoDisablePeriod = '30 Days',
        candidateCode,
      } = item;

      if (!firstName?.trim() || !lastName?.trim() || !email?.trim() || !position?.trim()) {
        errors.push(`Missing required fields for ${email || 'unknown entry'}`);
        continue;
      }

      const normalizedEmail = email.trim().toLowerCase();
      const existingUser = await prisma.user.findUnique({ where: { email: normalizedEmail } });
      if (existingUser) {
        errors.push(`Email ${normalizedEmail} is already registered.`);
        continue;
      }

      const rawPassword = password || `Candidate${Math.floor(100000 + Math.random() * 900000)}!`;
      const passwordHash = await hashPassword(rawPassword);
      const code = candidateCode || generateCandidateId(firstName, lastName);

      const record = await prisma.$transaction(async (tx) => {
        const user = await tx.user.create({
          data: {
            email: normalizedEmail,
            passwordHash,
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            phone: phone?.trim() || null,
            avatarUrl: profileImage || '/candidate-profile/default.svg',
            role: 'CANDIDATE',
            status: 'ACTIVE',
            companyId: session.companyId,
          },
        });

        return tx.candidateProfile.create({
          data: {
            candidateCode: code,
            userId: user.id,
            companyId: session.companyId,
            position: position.trim(),
            encryptedPassword: encryptCredential(rawPassword),
            autoDisablePeriod,
            status: 'ACTIVE',
          },
          include: { user: true },
        });
      });

      await prisma.notification.create({
        data: {
          companyId: session.companyId,
          title: 'New Candidate Added',
          description: `${record.user.firstName} ${record.user.lastName} (${record.candidateCode}) registered for ${record.position}.`,
          category: 'CANDIDATES',
          icon: 'solar:user-check-bold',
          actionUrl: '/company/candidate',
        },
      });

      await sendEmail({
        to: normalizedEmail,
        subject: `HireVision AI — Candidate Portal Access (${record.position})`,
        templateName: 'candidate_created',
        text: `Hello ${record.user.firstName}, your candidate ID is ${record.candidateCode}.`,
      });

      created.push(formatCandidateRecord(record));
      activeCandidatesCount += 1;
    }

    if (created.length === 0 && errors.length > 0) {
      return NextResponse.json({ error: errors.join(' '), errors }, { status: 400 });
    }

    return NextResponse.json(
      { candidates: created, candidate: created[0] || null, errors },
      { status: 201 }
    );
  } catch (err) {
    console.error('POST /api/company/candidates error:', err);
    return NextResponse.json({ error: 'Failed to create candidate profile.' }, { status: 500 });
  }
}

export async function DELETE(request) {
  const { error, session } = await requireRole(['ADMIN', 'COMPANY'], request);
  if (error) return error;

  try {
    const body = await request.json();
    const ids = Array.isArray(body.ids) ? body.ids : [];
    if (ids.length === 0) {
      return NextResponse.json({ error: 'No candidate IDs provided.' }, { status: 400 });
    }

    const profiles = await prisma.candidateProfile.findMany({
      where: {
        id: { in: ids },
        ...(session.role !== 'ADMIN' ? { companyId: session.companyId } : {}),
      },
      select: { id: true, userId: true },
    });

    const userIds = profiles.map((p) => p.userId);
    await prisma.user.deleteMany({ where: { id: { in: userIds } } });

    return NextResponse.json({ deletedCount: profiles.length });
  } catch (err) {
    console.error('DELETE /api/company/candidates error:', err);
    return NextResponse.json({ error: 'Failed to delete selected candidates.' }, { status: 500 });
  }
}
