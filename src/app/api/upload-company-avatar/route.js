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

    if (!file || typeof file === 'string') {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Clean filename and create unique timestamped name
    const ext = path.extname(file.name) || '.png';
    const cleanBase = path.basename(file.name, ext).replace(/[^a-zA-Z0-9_-]/g, '_');
    const fileName = `company_${cleanBase}_${Date.now()}${ext}`;

    const uploadDir = path.join(process.cwd(), 'public', 'company-profile');
    await fs.mkdir(uploadDir, { recursive: true });

    const filePath = path.join(uploadDir, fileName);
    await fs.writeFile(filePath, buffer);

    const publicPath = `/company-profile/${fileName}`;

    return NextResponse.json({
      success: true,
      filePath: publicPath,
      fileName,
    });
  } catch (error) {
    console.error('Error saving uploaded company profile avatar:', error);
    return NextResponse.json(
      { error: 'Failed to upload avatar image' },
      { status: 500 }
    );
  }
}
