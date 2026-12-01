import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { prisma, requireRole } from '@/components/db';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const { error, session } = await requireRole(['ADMIN', 'COMPANY', 'REVIEWER'], request);
  if (error) return error;

  if (session.role !== 'ADMIN' && !session.companyId) {
    return NextResponse.json({ error: 'Forbidden: No company linked to this account.' }, { status: 403 });
  }

  if (!session.companyId) {
    return NextResponse.json({
      subscription: null,
      activeSeats: 0,
      activeCandidates: 0,
      candidateFairUsageLimit: 1000,
      invoices: [],
    });
  }

  try {
    const [subscription, activeSeats, activeCandidates, totalInterviews, company] = await Promise.all([
      prisma.subscription.findUnique({
        where: { companyId: session.companyId },
        include: {
          products: true,
          invoices: { orderBy: { issuedDate: 'desc' } },
        },
      }),
      prisma.reviewerProfile.count({
        where: { companyId: session.companyId, status: 'ACTIVE' },
      }),
      prisma.candidateProfile.count({
        where: { companyId: session.companyId, status: 'ACTIVE' },
      }),
      prisma.interview.count({
        where: { companyId: session.companyId },
      }),
      prisma.company.findUnique({
        where: { id: session.companyId },
      }),
    ]);

    return NextResponse.json({
      subscription,
      activeSeats,
      activeCandidates,
      candidateFairUsageLimit: 1000,
      totalInterviews,
      company,
      invoices: subscription?.invoices || [],
    });
  } catch (err) {
    console.error('GET /api/company/subscription error:', err);
    return NextResponse.json({ error: 'Failed to load subscription.' }, { status: 500 });
  }
}

export async function POST(request) {
  const { error, session } = await requireRole(['ADMIN', 'COMPANY'], request);
  if (error) return error;

  if (!session.companyId) {
    return NextResponse.json({ error: 'Company context required.' }, { status: 400 });
  }

  try {
    const body = await request.json();
    const { interviewsToAdd, amountCents, description } = body;

    if (!interviewsToAdd || interviewsToAdd <= 0) {
      return NextResponse.json({ error: 'Invalid interview credit pack.' }, { status: 400 });
    }

    const sub = await prisma.subscription.findUnique({
      where: { companyId: session.companyId },
    });

    if (!sub) {
      return NextResponse.json({ error: 'No active subscription found.' }, { status: 404 });
    }

    const invoiceNumber = `INV-${new Date().getFullYear()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

    const [updatedSub, invoice] = await prisma.$transaction([
      prisma.subscription.update({
        where: { id: sub.id },
        data: {
          extraCredits: { increment: Number(interviewsToAdd) },
          maxInterviews: { increment: Number(interviewsToAdd) },
        },
        include: { products: true },
      }),
      prisma.invoice.create({
        data: {
          invoiceNumber,
          subscriptionId: sub.id,
          companyId: session.companyId,
          coveragePeriod: 'On-Demand Credit Pack (Non-Expiring)',
          planDescription: description || `+${interviewsToAdd} AI Interview Credits`,
          amountCents: Number(amountCents || 49900),
          currency: 'USD',
          status: 'PAID',
        },
      }),
    ]);

    return NextResponse.json({ subscription: updatedSub, invoice }, { status: 201 });
  } catch (err) {
    console.error('POST /api/company/subscription error:', err);
    return NextResponse.json({ error: 'Failed to add interview credits.' }, { status: 500 });
  }
}
