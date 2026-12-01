import { NextResponse } from 'next/server';
import { prisma, sendEmail } from '@/components/db';

export async function POST(request) {
  try {
    const body = await request.json();
    const { fullName, email, company, subject, message } = body;

    if (!fullName?.trim() || !email?.trim() || !subject?.trim() || !message?.trim()) {
      return NextResponse.json(
        { error: 'Name, email, subject, and message are required.' },
        { status: 400 }
      );
    }

    const record = await prisma.contactSubmission.create({
      data: {
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        company: company?.trim() || null,
        subject: subject.trim(),
        message: message.trim(),
      },
    });

    await sendEmail({
      to: record.email,
      subject: `HireVision AI — We received your inquiry: ${record.subject}`,
      templateName: 'contact_confirmation',
      text: `Hello ${record.fullName}, thank you for reaching out to HireVision AI. Our team will respond shortly.`,
    });

    return NextResponse.json({ success: true, id: record.id }, { status: 201 });
  } catch (err) {
    console.error('POST /api/contact error:', err);
    return NextResponse.json({ error: 'Failed to submit contact inquiry.' }, { status: 500 });
  }
}
