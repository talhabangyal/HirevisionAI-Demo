import { NextResponse } from 'next/server';
import { prisma, requireRole, sanitizeUser } from '@/components/db';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const { error, session } = await requireRole(['ADMIN', 'COMPANY', 'REVIEWER'], request);
  if (error) return error;

  if (session.role !== 'ADMIN' && !session.companyId) {
    return NextResponse.json(
      { error: 'Forbidden: No company linked to this account.' },
      { status: 403 }
    );
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      include: { company: true },
    });

    if (!user) {
      return NextResponse.json({ error: 'Authenticated user not found.' }, { status: 404 });
    }

    return NextResponse.json({
      personal: sanitizeUser(user),
      company: user.company || null,
    });
  } catch (err) {
    console.error('GET /api/company/profile error:', err);
    return NextResponse.json({ error: 'Failed to load profile from database.' }, { status: 500 });
  }
}

export async function PATCH(request) {
  const { error, session } = await requireRole(['ADMIN', 'COMPANY', 'REVIEWER'], request);
  if (error) return error;

  try {
    const body = await request.json();
    const { section, data } = body;

    if (section === 'personal' && data) {
      const updatedUser = await prisma.user.update({
        where: { id: session.userId },
        data: {
          ...(data.firstName !== undefined ? { firstName: data.firstName.trim() } : {}),
          ...(data.lastName !== undefined ? { lastName: data.lastName.trim() } : {}),
          ...(data.phone !== undefined ? { phone: data.phone.trim() || null } : {}),
          ...(data.jobTitle !== undefined ? { jobTitle: data.jobTitle.trim() || null } : {}),
          ...(data.bio !== undefined ? { bio: data.bio.trim() || null } : {}),
          ...(data.avatarUrl !== undefined ? { avatarUrl: data.avatarUrl } : {}),
        },
        include: { company: true },
      });

      return NextResponse.json({
        personal: sanitizeUser(updatedUser),
        company: updatedUser.company,
      });
    }

    if (section === 'company' && data) {
      if (!session.companyId) {
        return NextResponse.json(
          { error: 'No company associated with this account.' },
          { status: 403 }
        );
      }

      const updatedCompany = await prisma.company.update({
        where: { id: session.companyId },
        data: {
          ...(data.name !== undefined ? { name: data.name.trim() } : {}),
          ...(data.industry !== undefined ? { industry: data.industry.trim() || null } : {}),
          ...(data.website !== undefined ? { website: data.website.trim() || null } : {}),
          ...(data.department !== undefined ? { department: data.department.trim() || null } : {}),
          ...(data.headquarters !== undefined ? { headquarters: data.headquarters.trim() || null } : {}),
          ...(data.size !== undefined ? { size: data.size.trim() || null } : {}),
          ...(data.logoUrl !== undefined ? { logoUrl: data.logoUrl } : {}),
          ...(data.description !== undefined ? { description: data.description.trim() || null } : {}),
        },
      });

      return NextResponse.json({ company: updatedCompany });
    }

    return NextResponse.json({ error: 'Invalid profile section.' }, { status: 400 });
  } catch (err) {
    console.error('PATCH /api/company/profile error:', err);
    return NextResponse.json({ error: 'Failed to update profile.' }, { status: 500 });
  }
}
