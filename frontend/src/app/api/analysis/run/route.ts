import { NextResponse } from 'next/server';
import { runAnalysisJob } from '@/services/analysis';
import { jsonWithSource } from '@/services/data-source';

export async function POST() {
  try {
    const result = await runAnalysisJob();
    return jsonWithSource(result);
  } catch {
    return NextResponse.json({ error: 'Failed to run analysis job' }, { status: 500 });
  }
}
