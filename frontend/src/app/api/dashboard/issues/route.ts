import { NextResponse } from 'next/server';
import { getIssuesData, updateIssuesStatus } from '@/services/issues';
import { jsonWithSource } from '@/services/data-source';

export async function GET() {
  try {
    const result = await getIssuesData();
    return jsonWithSource(result);
  } catch {
    return NextResponse.json({ error: 'Failed to fetch dashboard issues data' }, { status: 500 });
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

    const result = await updateIssuesStatus(ids, status);
    return jsonWithSource(result);
  } catch (error) {
    console.error('[/api/dashboard/issues] Error updating status:', error);
    return NextResponse.json({ error: 'Failed to update issues status' }, { status: 500 });
  }
}

