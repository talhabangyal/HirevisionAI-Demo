import { NextResponse } from 'next/server';
import { prisma, requireRole, hashPassword, sendEmail } from '@/components/db';
import { generateEmployeeId } from '@/components/company/userUtils';

function formatReviewerRecord(record) {
  return {
    id: record.id,
    employeeCode: record.employeeCode,
    userId: record.userId,
    companyId: record.companyId,
    firstName: record.user.firstName,
    lastName: record.user.lastName,
    email: record.user.email,
    phone: record.user.phone || '',
    profileImage: record.user.avatarUrl || '/company-profile/company-avatar-1.svg',
    role: record.titleRole,
    department: record.department,
    canResolveFlags: record.canResolveFlags,
    canCertifyScorecards: record.canCertifyScorecards,
    flagsAssisted: record.flagsAssisted,
    verifiedInterviews: record.verifiedInterviews,
    autoDisablePeriod: record.autoDisablePeriod,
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

    const [records, subscription] = await Promise.all([
      prisma.reviewerProfile.findMany({
        where,
        include: { user: true },
        orderBy: { createdAt: 'desc' },
      }),
      session.companyId
        ? prisma.subscription.findUnique({ where: { companyId: session.companyId } })
        : null,
    ]);

    const employees = records.map(formatReviewerRecord);
    const activeSeats = employees.filter((e) => e.status === 'active').length;
    const maxSeats = subscription?.maxSeats ?? 25;

    return NextResponse.json({
      employees,
      activeSeats,
      maxSeats,
    });
  } catch (err) {
    console.error('GET /api/company/users error:', err);
    return NextResponse.json({ error: 'Failed to load company reviewers.' }, { status: 500 });
  }
}

export async function POST(request) {
  const { error, session } = await requireRole(['ADMIN', 'COMPANY'], request);
  if (error) return error;

  if (!session.companyId) {
    return NextResponse.json(
      { error: 'Company association is required to add reviewers.' },
      { status: 400 }
    );
  }

  try {
    const body = await request.json();
    const items = Array.isArray(body.employees) ? body.employees : [body];

    const [subscription, currentActiveSeats] = await Promise.all([
      prisma.subscription.findUnique({ where: { companyId: session.companyId } }),
      prisma.reviewerProfile.count({
        where: { companyId: session.companyId, status: 'ACTIVE' },
      }),
    ]);

    const maxSeats = subscription?.maxSeats ?? 25;
    if (currentActiveSeats + items.length > maxSeats) {
      return NextResponse.json(
        {
          error: `Seat limit exceeded: ${currentActiveSeats} of ${maxSeats} Talent Team Admin Seats are currently used.`,
        },
        { status: 400 }
      );
    }

    const created = [];
    const errors = [];

    for (const item of items) {
      const {
        firstName,
        lastName,
        email,
        phone,
        role = 'Lead Technical Interviewer',
        department = 'Engineering & AI',
        profileImage,
        password,
        canResolveFlags = true,
        canCertifyScorecards = true,
        autoDisablePeriod = 'Never',
        employeeCode,
      } = item;

      if (!firstName?.trim() || !lastName?.trim() || !email?.trim()) {
        errors.push(`Missing required fields for ${email || 'unknown entry'}`);
        continue;
      }

      const normalizedEmail = email.trim().toLowerCase();
      const existingUser = await prisma.user.findUnique({ where: { email: normalizedEmail } });
      if (existingUser) {
        errors.push(`Email ${normalizedEmail} is already registered.`);
        continue;
      }

      const rawPassword = password || `Reviewer${Math.floor(100000 + Math.random() * 900000)}#`;
      const passwordHash = await hashPassword(rawPassword);
      const code = employeeCode || generateEmployeeId(firstName, lastName);

      const record = await prisma.$transaction(async (tx) => {
        const user = await tx.user.create({
          data: {
            email: normalizedEmail,
            passwordHash,
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            phone: phone?.trim() || null,
            avatarUrl: profileImage || '/company-profile/company-avatar-1.svg',
            jobTitle: role,
            role: 'REVIEWER',
            status: 'ACTIVE',
            companyId: session.companyId,
          },
        });

        return tx.reviewerProfile.create({
          data: {
            employeeCode: code,
            userId: user.id,
            companyId: session.companyId,
            titleRole: role,
            department,
            canResolveFlags: Boolean(canResolveFlags),
            canCertifyScorecards: Boolean(canCertifyScorecards),
            autoDisablePeriod,
            status: 'ACTIVE',
          },
          include: { user: true },
        });
      });

      await sendEmail({
        to: normalizedEmail,
        subject: 'HireVision AI — Interview Reviewer Seat Assigned',
        templateName: 'reviewer_invited',
        text: `Hello ${record.user.firstName}, you have been assigned a Talent Team Reviewer seat (${record.employeeCode}).`,
      });

      created.push(formatReviewerRecord(record));
    }

    if (created.length === 0 && errors.length > 0) {
      return NextResponse.json({ error: errors.join(' '), errors }, { status: 400 });
    }

    return NextResponse.json(
      { employees: created, employee: created[0] || null, errors },
      { status: 201 }
    );
  } catch (err) {
    console.error('POST /api/company/users error:', err);
    return NextResponse.json({ error: 'Failed to create reviewer account.' }, { status: 500 });
  }
}

export async function DELETE(request) {
  const { error, session } = await requireRole(['ADMIN', 'COMPANY'], request);
  if (error) return error;

  try {
    const body = await request.json();
    const ids = Array.isArray(body.ids) ? body.ids : [];
    if (ids.length === 0) {
      return NextResponse.json({ error: 'No reviewer IDs provided.' }, { status: 400 });
    }

    const profiles = await prisma.reviewerProfile.findMany({
      where: {
        id: { in: ids },
        ...(session.role !== 'ADMIN' ? { companyId: session.companyId } : {}),
      },
      select: { id: true, userId: true },
    });

    await prisma.user.deleteMany({ where: { id: { in: profiles.map((p) => p.userId) } } });

    return NextResponse.json({ deletedCount: profiles.length });
  } catch (err) {
    console.error('DELETE /api/company/users error:', err);
    return NextResponse.json({ error: 'Failed to delete selected reviewers.' }, { status: 500 });
  }
}
