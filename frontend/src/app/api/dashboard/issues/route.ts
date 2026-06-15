import { NextResponse } from 'next/server';
import { getIssuesData } from '@/services/issues';
import { jsonWithSource } from '@/services/data-source';

export async function GET() {
  try {
    const result = await getIssuesData();
    return jsonWithSource(result);
  } catch {
    return NextResponse.json({ error: 'Failed to fetch dashboard issues data' }, { status: 500 });
  }
}
