import { NextResponse } from 'next/server';
import { getAnalysisOverviewData } from '@/services/analysis';
import { jsonWithSource } from '@/services/data-source';

export async function GET() {
  try {
    const result = await getAnalysisOverviewData();
    return jsonWithSource(result);
  } catch {
    return NextResponse.json({ error: 'Failed to fetch analysis data' }, { status: 500 });
  }
}
