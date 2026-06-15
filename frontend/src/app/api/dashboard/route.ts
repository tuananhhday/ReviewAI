import { NextResponse } from 'next/server';
import { getDashboardData } from '@/services/dashboard';
import { jsonWithSource } from '@/services/data-source';

export async function GET() {
  try {
    const result = await getDashboardData();
    return jsonWithSource(result);
  } catch {
    return NextResponse.json({ error: 'Failed to fetch dashboard data' }, { status: 500 });
  }
}
