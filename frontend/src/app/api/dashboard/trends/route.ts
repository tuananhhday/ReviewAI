import { NextResponse } from 'next/server';
import { trendMetrics } from '@/lib/demo-data';

export async function GET() {
  try {
    return NextResponse.json(trendMetrics);
  } catch {
    return NextResponse.json({ error: 'Failed to fetch dashboard trends data' }, { status: 500 });
  }
}
