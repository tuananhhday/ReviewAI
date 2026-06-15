import { NextResponse } from 'next/server';
import { getTrendMetricsData } from '@/services/trends';
import { jsonWithSource } from '@/services/data-source';

export async function GET() {
  try {
    const result = await getTrendMetricsData();
    return jsonWithSource(result);
  } catch {
    return NextResponse.json({ error: 'Failed to fetch dashboard trends data' }, { status: 500 });
  }
}
