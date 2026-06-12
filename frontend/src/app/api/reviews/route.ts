import { NextResponse } from 'next/server';
import { getReviewsData } from '@/services/reviews';

export async function GET() {
  try {
    const data = await getReviewsData();
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: 'Failed to fetch reviews data' }, { status: 500 });
  }
}
