import { NextResponse } from 'next/server';
import { runAnalysisJob } from '@/services/analysis';

export async function POST() {
  try {
    const data = await runAnalysisJob();
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: 'Failed to run analysis job' }, { status: 500 });
  }
}
