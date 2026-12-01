import { NextResponse } from 'next/server';
import { prisma, requireRole } from '@/components/db';
import {
  PRODUCT_MAP_TO_ENUM,
  COMPLEXITY_TO_ENUM,
  resolveInterviewMode,
  formatInterviewRecord,
} from '../helpers';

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

    let enumProducts;
    let resolvedMode;
    if (Array.isArray(body.products)) {
      enumProducts = body.products.map((p) => PRODUCT_MAP_TO_ENUM[p]).filter(Boolean);
      if (enumProducts.length === 0) {
        return NextResponse.json(
          { error: 'At least one valid HireVision AI product must be selected.' },
          { status: 400 }
        );
      }
      resolvedMode = resolveInterviewMode(enumProducts, body.mode);
    }

    const updated = await prisma.interview.update({
      where: { id },
      data: {
        ...(body.name !== undefined && String(body.name).trim()
          ? { name: String(body.name).trim() }
          : {}),
        ...(body.position !== undefined && String(body.position).trim()
          ? { position: String(body.position).trim() }
          : {}),
        ...(body.complexity !== undefined
          ? { complexity: COMPLEXITY_TO_ENUM[body.complexity] || existing.complexity }
          : {}),
        ...(body.date !== undefined ? { scheduledDate: body.date } : {}),
        ...(body.time !== undefined ? { scheduledTime: body.time } : {}),
        ...(body.duration !== undefined ? { durationMinutes: Number(body.duration) } : {}),
        ...(enumProducts ? { products: enumProducts, mode: resolvedMode } : {}),
        ...(body.autoDisableAfterTest !== undefined
          ? { autoDisableAfterTest: Boolean(body.autoDisableAfterTest) }
          : {}),
        ...(body.requireDesktopApp !== undefined
          ? { requireDesktopApp: Boolean(body.requireDesktopApp) }
          : {}),
        ...(body.status ? { status: body.status.toUpperCase() } : {}),
        ...(body.score !== undefined ? { score: Number(body.score) } : {}),
        ...(body.proctoringSummary !== undefined ? { proctoringSummary: body.proctoringSummary } : {}),
      },
      include: {
        candidate: { include: { user: true } },
        _count: { select: { flags: true } },
      },
    });

    return NextResponse.json({ interview: formatInterviewRecord(updated) });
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
