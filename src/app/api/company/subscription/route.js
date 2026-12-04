import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { prisma, requireRole } from '@/components/db';

export const dynamic = 'force-dynamic';

const LEGACY_USD_TO_PKR_CENTS = {
  49900: 13900000,
  199900: 55900000,
  349900: 97900000,
};

function convertAmountToPkrCents(amountCents, currency) {
  if ((currency || 'PKR').toUpperCase() === 'PKR') {
    return Number(amountCents) || 0;
  }
  const num = Number(amountCents) || 0;
  if (LEGACY_USD_TO_PKR_CENTS[num]) {
    return LEGACY_USD_TO_PKR_CENTS[num];
  }
  return Math.round(num * 278);
}

function normalizeInvoiceToPkr(invoice) {
  if (!invoice) return invoice;
  return {
    ...invoice,
    amountCents: convertAmountToPkrCents(invoice.amountCents, invoice.currency),
    currency: 'PKR',
  };
}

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

    const normalizedInvoices = (subscription?.invoices || []).map(normalizeInvoiceToPkr);

    return NextResponse.json({
      subscription: subscription ? { ...subscription, invoices: normalizedInvoices } : null,
      activeSeats,
      activeCandidates,
      candidateFairUsageLimit: 1000,
      totalInterviews,
      company,
      invoices: normalizedInvoices,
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

    const invoice = await prisma.invoice.create({
      data: {
        invoiceNumber,
        subscriptionId: sub.id,
        companyId: session.companyId,
        coveragePeriod: 'On-Demand Credit Pack (Non-Expiring)',
        planDescription: description || `+${Number(interviewsToAdd).toLocaleString()} AI Interview Credits`,
        amountCents: Number(amountCents || 13900000),
        currency: 'PKR',
        status: 'PENDING',
      },
    });

    return NextResponse.json({ subscription: sub, invoice }, { status: 201 });
  } catch (err) {
    console.error('POST /api/company/subscription error:', err);
    return NextResponse.json({ error: 'Failed to create credit pack invoice.' }, { status: 500 });
  }
}

export async function PATCH(request) {
  const { error, session } = await requireRole(['ADMIN', 'COMPANY'], request);
  if (error) return error;

  if (!session.companyId) {
    return NextResponse.json({ error: 'Company context required.' }, { status: 400 });
  }

  try {
    const body = await request.json();
    const { invoiceId } = body;

    if (!invoiceId) {
      return NextResponse.json({ error: 'Invoice ID is required.' }, { status: 400 });
    }

    const invoice = await prisma.invoice.findFirst({
      where: { id: invoiceId, companyId: session.companyId },
    });

    if (!invoice) {
      return NextResponse.json({ error: 'Invoice not found.' }, { status: 404 });
    }

    if (invoice.status === 'PAID') {
      return NextResponse.json({ error: 'Invoice is already paid.' }, { status: 400 });
    }

    if (invoice.status !== 'PENDING') {
      return NextResponse.json({ error: `Cannot pay invoice with status ${invoice.status}.` }, { status: 400 });
    }

    // Extract AI interview credits from description for on-demand credit pack invoices
    let creditsToAdd = 0;
    if (invoice.coveragePeriod?.startsWith('On-Demand Credit Pack')) {
      const match = invoice.planDescription?.match(/\+?([\d,]+)\s+AI Interview Credits/i);
      if (match) {
        creditsToAdd = parseInt(match[1].replace(/,/g, ''), 10) || 0;
      }
    }

    const pkrAmountCents = convertAmountToPkrCents(invoice.amountCents, invoice.currency);

    const [updatedInvoice, updatedSub] = await prisma.$transaction([
      prisma.invoice.update({
        where: { id: invoice.id },
        data: {
          status: 'PAID',
          currency: 'PKR',
          amountCents: pkrAmountCents,
        },
      }),
      prisma.subscription.update({
        where: { id: invoice.subscriptionId },
        data:
          creditsToAdd > 0
            ? {
                extraCredits: { increment: creditsToAdd },
                maxInterviews: { increment: creditsToAdd },
              }
            : {},
        include: { products: true },
      }),
    ]);

    return NextResponse.json({ subscription: updatedSub, invoice: updatedInvoice }, { status: 200 });
  } catch (err) {
    console.error('PATCH /api/company/subscription error:', err);
    return NextResponse.json({ error: 'Failed to process invoice payment.' }, { status: 500 });
  }
}
