import { NextResponse } from 'next/server';
import { getIssuesData } from '@/services/issues';

export async function GET() {
  try {
    const data = await getIssuesData();
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: 'Failed to fetch dashboard issues data' }, { status: 500 });
  }
}
