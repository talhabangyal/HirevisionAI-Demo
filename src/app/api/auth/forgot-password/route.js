import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { prisma, sendEmail } from '@/components/db';

export async function POST(request) {
  try {
    const body = await request.json();
    const { email } = body;

    if (!email?.trim()) {
      return NextResponse.json(
        { error: 'Please provide your registered email address.' },
        { status: 400 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    // Always return generic success to prevent email enumeration
    if (user && user.status === 'ACTIVE') {
      const resetToken = crypto.randomBytes(32).toString('hex');
      const resetExpires = new Date(Date.now() + 1000 * 60 * 60); // 1 hour

      await prisma.user.update({
        where: { id: user.id },
        data: {
          passwordResetToken: resetToken,
          passwordResetExpires: resetExpires,
        },
      });

      const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
      await sendEmail({
        to: user.email,
        subject: 'HireVision AI — Password Reset Request',
        templateName: 'password_reset',
        text: `Reset your password using this link (valid for 1 hour): ${appUrl}/auth/reset-password?token=${resetToken}`,
      });
    }

    return NextResponse.json({
      success: true,
      message:
        'If an account exists for that email address, password reset instructions have been dispatched.',
    });
  } catch (err) {
    console.error('Forgot Password API error:', err);
    return NextResponse.json(
      { error: 'Unable to process password reset request.' },
      { status: 500 }
    );
  }
}
