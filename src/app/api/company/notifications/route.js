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
    const where = session.role === 'ADMIN' && !session.companyId
      ? {}
      : { companyId: session.companyId };

    const notifications = await prisma.notification.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    return NextResponse.json({ notifications });
  } catch (err) {
    console.error('GET /api/company/notifications error:', err);
    return NextResponse.json({ error: 'Failed to load notifications.' }, { status: 500 });
  }
}

export async function PATCH(request) {
  const { error, session } = await requireRole(['ADMIN', 'COMPANY', 'REVIEWER'], request);
  if (error) return error;

  try {
    const body = await request.json();
    const { id, markAllRead } = body;

    if (markAllRead) {
      await prisma.notification.updateMany({
        where: {
          ...(session.companyId ? { companyId: session.companyId } : {}),
          isUnread: true,
        },
        data: { isUnread: false },
      });
      return NextResponse.json({ success: true });
    }

    if (id) {
      await prisma.notification.updateMany({
        where: {
          id,
          ...(session.companyId ? { companyId: session.companyId } : {}),
        },
        data: { isUnread: false },
      });
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  } catch (err) {
    console.error('PATCH /api/company/notifications error:', err);
    return NextResponse.json({ error: 'Failed to update notifications.' }, { status: 500 });
  }
}

export async function DELETE(request) {
  const { error, session } = await requireRole(['ADMIN', 'COMPANY', 'REVIEWER'], request);
  if (error) return error;

  try {
    await prisma.notification.deleteMany({
      where: session.companyId ? { companyId: session.companyId } : {},
    });
    return NextResponse.json({ cleared: true });
  } catch (err) {
    console.error('DELETE /api/company/notifications error:', err);
    return NextResponse.json({ error: 'Failed to clear notifications.' }, { status: 500 });
  }
}
