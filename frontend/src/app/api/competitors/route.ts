import { NextResponse } from 'next/server';
import { getCompetitorsData } from '@/services/competitors';
import { jsonWithSource } from '@/services/data-source';

export async function GET() {
  try {
    const result = await getCompetitorsData();
    return jsonWithSource(result);
  } catch (error) {
    console.error('API route error in /api/competitors:', error);
    return NextResponse.json({ error: 'Failed to fetch competitors data' }, { status: 500 });
  }
}
