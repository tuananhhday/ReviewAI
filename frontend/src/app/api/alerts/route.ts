import { NextResponse } from 'next/server';
import { getAlertsData } from '@/services/alerts';
import { jsonWithSource } from '@/services/data-source';

export async function GET() {
  try {
    const result = await getAlertsData();
    return jsonWithSource(result);
  } catch {
    return NextResponse.json({ error: 'Failed to fetch alerts data' }, { status: 500 });
  }
}
