import { NextResponse } from 'next/server';
import { getRecommendationsData } from '@/services/recommendations';
import { jsonWithSource } from '@/services/data-source';

export async function GET() {
  try {
    const result = await getRecommendationsData();
    return jsonWithSource(result);
  } catch {
    return NextResponse.json({ error: 'Failed to fetch recommendations data' }, { status: 500 });
  }
}
