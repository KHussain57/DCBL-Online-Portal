import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { candidateArn, candidateMobile, paperCode } = body;

    if (!paperCode) {
      return NextResponse.json({ error: 'Paper code is required.' }, { status: 400 });
    }

    const dataDir = path.join(process.cwd(), 'data');
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

    const filePath = path.join(dataDir, 'rescrutiny_applications.json');
    let list: any[] = [];
    if (fs.existsSync(filePath)) {
      try {
        list = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      } catch {
        list = [];
      }
    }

    list.push({
      ...body,
      receivedAt: new Date().toISOString()
    });

    fs.writeFileSync(filePath, JSON.stringify(list, null, 2), 'utf8');

    return NextResponse.json({
      success: true,
      message: 'Re-scrutiny application recorded successfully.'
    });
  } catch (error) {
    console.error('Error recording rescrutiny application:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}