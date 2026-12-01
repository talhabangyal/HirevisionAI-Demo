import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import { requireRole } from '@/components/db';

export async function POST(request) {
  const { error } = await requireRole(['ADMIN', 'COMPANY', 'REVIEWER'], request);
  if (error) return error;

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    const companyName = formData.get('companyName') || 'company';
    const iconType = formData.get('iconType') === 'desktop-icon' ? 'desktop-icon' : 'logo';

    if (!file || typeof file === 'string') {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Sanitize company name to produce format: (companyname-logo.ext or companyname-desktop-icon.ext)
    const ext = path.extname(file.name) || '.png';
    const cleanCompany = String(companyName)
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]/g, '');
    const safeName = cleanCompany || 'company';
    const fileName = `${safeName}-${iconType}${ext}`;

    const logoDir = path.join(process.cwd(), 'public', 'logo');
    await fs.mkdir(logoDir, { recursive: true });

    const filePath = path.join(logoDir, fileName);
    await fs.writeFile(filePath, buffer);

    const publicPath = `/logo/${fileName}`;

    return NextResponse.json({
      success: true,
      filePath: publicPath,
    });
  } catch (error) {
    console.error('Error saving company logo:', error);
    return NextResponse.json(
      { error: 'Failed to upload company logo' },
      { status: 500 }
    );
  }
}
