import { NextResponse } from 'next/server';
import { createReviewImport, getImportBatchesData } from '@/services/imports';

export async function GET() {
  try {
    const data = await getImportBatchesData();
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: 'Failed to fetch import batches' }, { status: 500 });
  }
}

export async function POST() {
  try {
    const data = await createReviewImport();
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: 'Failed to create review import' }, { status: 500 });
  }
}
