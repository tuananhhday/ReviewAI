import { NextResponse } from 'next/server';
import { getAlertsData } from '@/services/alerts';

export async function GET() {
  try {
    const data = await getAlertsData();
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: 'Failed to fetch alerts data' }, { status: 500 });
  }
}
