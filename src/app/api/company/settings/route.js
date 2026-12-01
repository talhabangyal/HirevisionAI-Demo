import { NextResponse } from 'next/server';
import {
  prisma,
  requireRole,
  hashPassword,
  verifyPassword,
  sanitizeUser,
} from '@/components/db';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const { error, session } = await requireRole(['ADMIN', 'COMPANY', 'REVIEWER'], request, {
    includeCompany: true,
  });
  if (error) return error;

  if (session.role !== 'ADMIN' && !session.companyId) {
    return NextResponse.json({ error: 'Forbidden: No company linked to this account.' }, { status: 403 });
  }

  return NextResponse.json({
    user: sanitizeUser(session.user),
    company: session.company || null,
  });
}

export async function PATCH(request) {
  const { error, session } = await requireRole(['ADMIN', 'COMPANY', 'REVIEWER'], request);
  if (error) return error;

  try {
    const body = await request.json();
    const { section, data } = body;

    if (section === 'security' && data) {
      const { currentPassword, newPassword, newEmail } = data;

      const dbUser = await prisma.user.findUnique({
        where: { id: session.userId },
        select: { id: true, email: true, passwordHash: true },
      });

      if (!dbUser) {
        return NextResponse.json({ error: 'User account not found.' }, { status: 404 });
      }

      const updateData = {};

      if (newEmail && newEmail.trim().toLowerCase() !== dbUser.email) {
        const normalized = newEmail.trim().toLowerCase();
        const conflict = await prisma.user.findUnique({
          where: { email: normalized },
          select: { id: true },
        });
        if (conflict) {
          return NextResponse.json({ error: 'That email address is already in use.' }, { status: 409 });
        }
        updateData.email = normalized;
      }

      if (newPassword) {
        if (!currentPassword) {
          return NextResponse.json(
            { error: 'Current password is required to set a new password.' },
            { status: 400 }
          );
        }
        if (String(newPassword).length < 8) {
          return NextResponse.json(
            { error: 'New password must be at least 8 characters long.' },
            { status: 400 }
          );
        }
        const ok = await verifyPassword(currentPassword, dbUser.passwordHash);
        if (!ok) {
          return NextResponse.json({ error: 'Current password is incorrect.' }, { status: 403 });
        }
        updateData.passwordHash = await hashPassword(newPassword);
      }

      if (Object.keys(updateData).length === 0) {
        return NextResponse.json({ error: 'No security changes submitted.' }, { status: 400 });
      }

      const updatedUser = await prisma.user.update({
        where: { id: session.userId },
        data: updateData,
      });

      return NextResponse.json({
        user: sanitizeUser(updatedUser),
        message: 'Account security settings updated.',
      });
    }

    if (section === 'organization' && data) {
      if (!session.companyId) {
        return NextResponse.json({ error: 'No company associated with this account.' }, { status: 403 });
      }

      const updatedCompany = await prisma.company.update({
        where: { id: session.companyId },
        data: {
          ...(data.billingEmail !== undefined ? { billingEmail: data.billingEmail.trim() || null } : {}),
          ...(data.taxId !== undefined ? { taxId: data.taxId.trim() || null } : {}),
          ...(data.billingAddress !== undefined ? { billingAddress: data.billingAddress.trim() || null } : {}),
          ...(data.department !== undefined ? { department: data.department.trim() || null } : {}),
          ...(data.size !== undefined ? { size: data.size.trim() || null } : {}),
        },
      });

      return NextResponse.json({
        company: updatedCompany,
        message: 'Organization & billing settings saved.',
      });
    }

    return NextResponse.json({ error: 'Invalid settings section.' }, { status: 400 });
  } catch (err) {
    console.error('PATCH /api/company/settings error:', err);
    return NextResponse.json({ error: 'Failed to update settings.' }, { status: 500 });
  }
}
