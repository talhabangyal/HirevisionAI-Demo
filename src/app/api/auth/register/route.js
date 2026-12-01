import { NextResponse } from 'next/server';
import crypto from 'crypto';
import {
  prisma,
  hashPassword,
  signAuthToken,
  setAuthCookie,
  sanitizeUser,
  sendEmail,
} from '@/components/db';

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      firstName,
      lastName,
      email,
      password,
      companyName,
      phone,
      role = 'COMPANY',
    } = body;

    if (!firstName?.trim() || !lastName?.trim() || !email?.trim() || !password) {
      return NextResponse.json(
        { error: 'First name, last name, email, and password are required.' },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: 'Password must be at least 8 characters long.' },
        { status: 400 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existing) {
      return NextResponse.json(
        { error: 'An account with this email already exists.' },
        { status: 409 }
      );
    }

    const allowedRegistrationRole = role === 'ADMIN' ? 'ADMIN' : 'COMPANY';
    const passwordHash = await hashPassword(password);

    const result = await prisma.$transaction(async (tx) => {
      let company = null;

      if (allowedRegistrationRole === 'COMPANY') {
        const renewalDate = new Date();
        renewalDate.setFullYear(renewalDate.getFullYear() + 1);
        const contractId = `HV-ENT-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

        company = await tx.company.create({
          data: {
            name: companyName?.trim() || `${firstName.trim()} ${lastName.trim()} Organization`,
            billingEmail: normalizedEmail,
            subscription: {
              create: {
                planName: 'Enterprise AI Suite',
                tierBadge: 'Annual Enterprise Contract',
                status: 'ACTIVE',
                billingCycle: 'Annual',
                contractId,
                maxInterviews: 10000,
                usedInterviews: 0,
                maxSeats: 25,
                maxAtsConnectors: 5,
                renewalDate,
                products: {
                  create: [
                    { productCode: 'H_VOICE', enabled: true },
                    { productCode: 'H_SCREEN', enabled: true },
                    { productCode: 'H_SHIELD', enabled: true },
                    { productCode: 'H_ROUTE', enabled: true },
                  ],
                },
              },
            },
          },
        });
      }

      const user = await tx.user.create({
        data: {
          email: normalizedEmail,
          passwordHash,
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          phone: phone?.trim() || null,
          role: allowedRegistrationRole,
          status: 'ACTIVE',
          companyId: company ? company.id : null,
          lastLoginAt: new Date(),
        },
        include: { company: true },
      });

      return { user, company };
    });

    const token = signAuthToken({
      userId: result.user.id,
      email: result.user.email,
      role: result.user.role,
      companyId: result.user.companyId,
    });

    await setAuthCookie(token);

    await sendEmail({
      to: result.user.email,
      subject: 'Welcome to HireVision AI Enterprise Portal',
      templateName: 'welcome_registration',
      text: `Hello ${result.user.firstName}, your HireVision AI ${result.user.role} account is ready.`,
    });

    return NextResponse.json(
      {
        user: sanitizeUser(result.user),
        token,
        redirectTo: '/company/dashboard',
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('Register API error:', err);
    const detail =
      process.env.NODE_ENV !== 'production' && err?.message
        ? ` (${err.code || 'ERR'}: ${err.message.split('\n')[0]})`
        : '';
    return NextResponse.json(
      {
        error: `Unable to complete registration. Verify PostgreSQL DATABASE_URL connection.${detail}`,
      },
      { status: 500 }
    );
  }
}
