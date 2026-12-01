import { NextResponse } from 'next/server';
import { prisma, requireRole, hashPassword, encryptCredential } from '@/components/db';

export async function PATCH(request, { params }) {
  const { error, session } = await requireRole(['ADMIN', 'COMPANY', 'REVIEWER'], request);
  if (error) return error;

  try {
    const { id } = await params;
    const body = await request.json();

    const existing = await prisma.candidateProfile.findUnique({
      where: { id },
      include: { user: true },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Candidate not found.' }, { status: 404 });
    }

    if (session.role !== 'ADMIN' && existing.companyId !== session.companyId) {
      return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
    }

    const nextStatus = body.status
      ? body.status.toUpperCase()
      : existing.status;

    const userUpdate = {
      ...(body.firstName !== undefined ? { firstName: body.firstName.trim() } : {}),
      ...(body.lastName !== undefined ? { lastName: body.lastName.trim() } : {}),
      ...(body.phone !== undefined ? { phone: body.phone.trim() || null } : {}),
      ...(body.profileImage !== undefined ? { avatarUrl: body.profileImage } : {}),
      status: nextStatus,
    };

    let nextEncryptedPassword;
    if (body.password && body.password.trim() && body.password !== '••••••••••••') {
      userUpdate.passwordHash = await hashPassword(body.password.trim());
      nextEncryptedPassword = encryptCredential(body.password.trim());
    }

    const updated = await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: existing.userId },
        data: userUpdate,
      });

      return tx.candidateProfile.update({
        where: { id },
        data: {
          ...(body.position !== undefined ? { position: body.position.trim() } : {}),
          ...(nextEncryptedPassword ? { encryptedPassword: nextEncryptedPassword } : {}),
          ...(body.autoDisablePeriod !== undefined ? { autoDisablePeriod: body.autoDisablePeriod } : {}),
          ...(body.autoDisableAfterTest !== undefined ? { autoDisableAfterTest: Boolean(body.autoDisableAfterTest) } : {}),
          status: nextStatus,
          disabledAt: nextStatus === 'ARCHIVED' || nextStatus === 'DISABLED' ? new Date() : null,
        },
        include: { user: true },
      });
    });

    return NextResponse.json({
      candidate: {
        id: updated.id,
        candidateCode: updated.candidateCode,
        userId: updated.userId,
        companyId: updated.companyId,
        firstName: updated.user.firstName,
        lastName: updated.user.lastName,
        email: updated.user.email,
        phone: updated.user.phone || '',
        profileImage: updated.user.avatarUrl || '/candidate-profile/default.svg',
        position: updated.position,
        autoDisablePeriod: updated.autoDisablePeriod,
        autoDisableAfterTest: updated.autoDisableAfterTest,
        status: updated.status.toLowerCase(),
        createdAt: updated.createdAt.toISOString(),
      },
    });
  } catch (err) {
    console.error('PATCH /api/company/candidates/[id] error:', err);
    return NextResponse.json({ error: 'Failed to update candidate.' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  const { error, session } = await requireRole(['ADMIN', 'COMPANY'], request);
  if (error) return error;

  try {
    const { id } = await params;
    const existing = await prisma.candidateProfile.findUnique({ where: { id } });

    if (!existing) {
      return NextResponse.json({ error: 'Candidate not found.' }, { status: 404 });
    }

    if (session.role !== 'ADMIN' && existing.companyId !== session.companyId) {
      return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
    }

    await prisma.user.delete({ where: { id: existing.userId } });

    return NextResponse.json({ deleted: true, id });
  } catch (err) {
    console.error('DELETE /api/company/candidates/[id] error:', err);
    return NextResponse.json({ error: 'Failed to delete candidate.' }, { status: 500 });
  }
}
