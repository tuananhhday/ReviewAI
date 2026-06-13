import { NextResponse } from 'next/server';
import { getAnalysisStatus } from '@/services/analysis';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ jobId: string }> },
) {
  try {
    const { jobId } = await params;
    const data = await getAnalysisStatus(jobId);
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: 'Failed to fetch analysis status' }, { status: 500 });
  }
}
