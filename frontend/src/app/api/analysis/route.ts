import { NextResponse } from 'next/server';
import { getAnalysisOverviewData } from '@/services/analysis';

export async function GET() {
  try {
    const data = await getAnalysisOverviewData();
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: 'Failed to fetch analysis data' }, { status: 500 });
  }
}
