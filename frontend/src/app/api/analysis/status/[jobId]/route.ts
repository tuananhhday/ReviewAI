import { NextResponse } from 'next/server';
import { getAnalysisStatus } from '@/services/analysis';
import { jsonWithSource } from '@/services/data-source';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ jobId: string }> },
) {
  try {
    const { jobId } = await params;
    const result = await getAnalysisStatus(jobId);
    return jsonWithSource(result);
  } catch {
    return NextResponse.json({ error: 'Failed to fetch analysis status' }, { status: 500 });
  }
}
