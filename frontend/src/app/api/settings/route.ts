import { NextResponse } from 'next/server';
import { getWorkspaceSettings } from '@/services/settings';
import { jsonWithSource } from '@/services/data-source';

export async function GET() {
  try {
    const result = await getWorkspaceSettings();
    return jsonWithSource(result);
  } catch (error) {
    console.error('API route error in /api/settings:', error);
    return NextResponse.json({ error: 'Failed to fetch settings data' }, { status: 500 });
  }
}
