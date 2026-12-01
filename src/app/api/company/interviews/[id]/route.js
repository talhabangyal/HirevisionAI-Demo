import { NextResponse } from 'next/server';
import { prisma, requireRole } from '@/components/db';

export async function GET(request, { params }) {
  const { error, session } = await requireRole(['ADMIN', 'COMPANY', 'REVIEWER'], request);
  if (error) return error;

  try {
    const { id } = await params;
    const interview = await prisma.interview.findUnique({
      where: { id },
      include: {
        candidate: { include: { user: true } },
        questions: { orderBy: { orderIndex: 'asc' } },
        flags: {
          include: { reviewer: { include: { user: true } } },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!interview) {
      return NextResponse.json({ error: 'Interview not found.' }, { status: 404 });
    }

    if (session.role !== 'ADMIN' && interview.companyId !== session.companyId) {
      return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
    }

    return NextResponse.json({ interview });
  } catch (err) {
    console.error('GET /api/company/interviews/[id] error:', err);
    return NextResponse.json({ error: 'Failed to fetch interview details.' }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  const { error, session } = await requireRole(['ADMIN', 'COMPANY', 'REVIEWER'], request, {
    includeProfiles: true,
  });
  if (error) return error;

  try {
    const { id } = await params;
    const body = await request.json();

    const existing = await prisma.interview.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Interview not found.' }, { status: 404 });
    }
    if (session.role !== 'ADMIN' && existing.companyId !== session.companyId) {
      return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
    }

    // Optional: resolve a specific proctoring flag by reviewer
    if (body.resolveFlagId) {
      await prisma.proctoringFlag.update({
        where: { id: body.resolveFlagId },
        data: {
          resolved: true,
          resolvedAt: new Date(),
          resolutionNote: body.resolutionNote || 'Reviewed and resolved by company reviewer.',
          reviewerId: session.reviewerProfile?.id || null,
        },
      });

      if (session.reviewerProfile?.id) {
        await prisma.reviewerProfile.update({
          where: { id: session.reviewerProfile.id },
          data: { flagsAssisted: { increment: 1 } },
        });
      }
    }

    const updated = await prisma.interview.update({
      where: { id },
      data: {
        ...(body.status ? { status: body.status.toUpperCase() } : {}),
        ...(body.score !== undefined ? { score: Number(body.score) } : {}),
        ...(body.proctoringSummary !== undefined ? { proctoringSummary: body.proctoringSummary } : {}),
      },
    });

    return NextResponse.json({ interview: updated });
  } catch (err) {
    console.error('PATCH /api/company/interviews/[id] error:', err);
    return NextResponse.json({ error: 'Failed to update interview.' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  const { error, session } = await requireRole(['ADMIN', 'COMPANY'], request);
  if (error) return error;

  try {
    const { id } = await params;
    const existing = await prisma.interview.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Interview not found.' }, { status: 404 });
    }
    if (session.role !== 'ADMIN' && existing.companyId !== session.companyId) {
      return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
    }

    await prisma.interview.delete({ where: { id } });
    return NextResponse.json({ deleted: true, id });
  } catch (err) {
    console.error('DELETE /api/company/interviews/[id] error:', err);
    return NextResponse.json({ error: 'Failed to delete interview.' }, { status: 500 });
  }
}
