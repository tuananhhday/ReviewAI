import { NextResponse } from 'next/server';
import { getRecommendationsData } from '@/services/recommendations';

export async function GET() {
  try {
    const data = await getRecommendationsData();
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: 'Failed to fetch recommendations data' }, { status: 500 });
  }
}
