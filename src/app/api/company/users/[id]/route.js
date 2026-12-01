import { NextResponse } from 'next/server';
import { prisma, requireRole } from '@/components/db';

export async function PATCH(request, { params }) {
  const { error, session } = await requireRole(['ADMIN', 'COMPANY'], request);
  if (error) return error;

  try {
    const { id } = await params;
    const body = await request.json();

    const existing = await prisma.reviewerProfile.findUnique({
      where: { id },
      include: { user: true },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Reviewer not found.' }, { status: 404 });
    }

    if (session.role !== 'ADMIN' && existing.companyId !== session.companyId) {
      return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
    }

    const nextStatus = body.status ? body.status.toUpperCase() : existing.status;

    const updated = await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: existing.userId },
        data: {
          ...(body.firstName !== undefined ? { firstName: body.firstName.trim() } : {}),
          ...(body.lastName !== undefined ? { lastName: body.lastName.trim() } : {}),
          ...(body.phone !== undefined ? { phone: body.phone.trim() || null } : {}),
          ...(body.profileImage !== undefined ? { avatarUrl: body.profileImage } : {}),
          ...(body.role !== undefined ? { jobTitle: body.role } : {}),
          status: nextStatus,
        },
      });

      return tx.reviewerProfile.update({
        where: { id },
        data: {
          ...(body.role !== undefined ? { titleRole: body.role } : {}),
          ...(body.department !== undefined ? { department: body.department } : {}),
          ...(body.canResolveFlags !== undefined ? { canResolveFlags: Boolean(body.canResolveFlags) } : {}),
          ...(body.canCertifyScorecards !== undefined ? { canCertifyScorecards: Boolean(body.canCertifyScorecards) } : {}),
          ...(body.autoDisablePeriod !== undefined ? { autoDisablePeriod: body.autoDisablePeriod } : {}),
          status: nextStatus,
        },
        include: { user: true },
      });
    });

    return NextResponse.json({
      employee: {
        id: updated.id,
        employeeCode: updated.employeeCode,
        userId: updated.userId,
        companyId: updated.companyId,
        firstName: updated.user.firstName,
        lastName: updated.user.lastName,
        email: updated.user.email,
        phone: updated.user.phone || '',
        profileImage: updated.user.avatarUrl || '/company-profile/company-avatar-1.svg',
        role: updated.titleRole,
        department: updated.department,
        canResolveFlags: updated.canResolveFlags,
        canCertifyScorecards: updated.canCertifyScorecards,
        flagsAssisted: updated.flagsAssisted,
        verifiedInterviews: updated.verifiedInterviews,
        autoDisablePeriod: updated.autoDisablePeriod,
        status: updated.status.toLowerCase(),
        createdAt: updated.createdAt.toISOString(),
      },
    });
  } catch (err) {
    console.error('PATCH /api/company/users/[id] error:', err);
    return NextResponse.json({ error: 'Failed to update reviewer.' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  const { error, session } = await requireRole(['ADMIN', 'COMPANY'], request);
  if (error) return error;

  try {
    const { id } = await params;
    const existing = await prisma.reviewerProfile.findUnique({ where: { id } });

    if (!existing) {
      return NextResponse.json({ error: 'Reviewer not found.' }, { status: 404 });
    }

    if (session.role !== 'ADMIN' && existing.companyId !== session.companyId) {
      return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
    }

    await prisma.user.delete({ where: { id: existing.userId } });
    return NextResponse.json({ deleted: true, id });
  } catch (err) {
    console.error('DELETE /api/company/users/[id] error:', err);
    return NextResponse.json({ error: 'Failed to delete reviewer.' }, { status: 500 });
  }
}
