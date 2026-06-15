import { NextResponse } from 'next/server';
import { getReviewsData } from '@/services/reviews';
import { jsonWithSource } from '@/services/data-source';

export async function GET() {
  try {
    const result = await getReviewsData();
    return jsonWithSource(result);
  } catch {
    return NextResponse.json({ error: 'Failed to fetch reviews data' }, { status: 500 });
  }
}
