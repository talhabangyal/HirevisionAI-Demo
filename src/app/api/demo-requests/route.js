import { NextResponse } from 'next/server';
import { prisma, sendEmail } from '@/components/db';

export async function POST(request) {
  try {
    const body = await request.json();
    const { fullName, workEmail, companyName, teamSize, productInterest, notes } = body;

    if (!fullName?.trim() || !workEmail?.trim() || !companyName?.trim()) {
      return NextResponse.json(
        { error: 'Full name, work email, and company name are required.' },
        { status: 400 }
      );
    }

    const record = await prisma.demoRequest.create({
      data: {
        fullName: fullName.trim(),
        workEmail: workEmail.trim().toLowerCase(),
        companyName: companyName.trim(),
        teamSize: teamSize || null,
        productInterest: productInterest || null,
        notes: notes || null,
      },
    });

    await sendEmail({
      to: record.workEmail,
      subject: 'HireVision AI — Demo Request Confirmed',
      templateName: 'demo_request',
      text: `Thank you ${record.fullName}, our enterprise solutions team has received your demo request for ${record.companyName}.`,
    });

    return NextResponse.json({ success: true, id: record.id }, { status: 201 });
  } catch (err) {
    console.error('POST /api/demo-requests error:', err);
    return NextResponse.json({ error: 'Failed to submit demo request.' }, { status: 500 });
  }
}
