import { NextResponse } from 'next/server';
import { getRecommendationsData, updateRecommendationsStatus } from '@/services/recommendations';
import { jsonWithSource } from '@/services/data-source';

export async function GET() {
  try {
    const result = await getRecommendationsData();
    return jsonWithSource(result);
  } catch {
    return NextResponse.json({ error: 'Failed to fetch recommendations data' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as {
      ids?: unknown;
      status?: unknown;
    } | null;
    const ids = Array.isArray(body?.ids) ? body.ids.map(String) : [];
    const status = typeof body?.status === 'string' ? body.status.trim() : '';

    if (ids.length === 0 || !status) {
      return NextResponse.json({ error: 'Missing ids or status' }, { status: 400 });
    }

    const result = await updateRecommendationsStatus(ids, status);
    return jsonWithSource(result);
  } catch (error) {
    console.error('[/api/recommendations] Error updating status:', error);
    return NextResponse.json({ error: 'Failed to update recommendations status' }, { status: 500 });
  }
}

