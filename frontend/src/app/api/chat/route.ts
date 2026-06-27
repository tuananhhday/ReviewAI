import { NextResponse } from 'next/server';
import { askAssistant } from '@/services/chat';
import { jsonWithSource } from '@/services/data-source';

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    question?: unknown;
    sessionId?: unknown;
  } | null;
  const question = typeof body?.question === 'string' ? body.question.trim() : '';
  const sessionId = typeof body?.sessionId === 'string' ? body.sessionId : undefined;

  if (!question) {
    return NextResponse.json({ error: 'Question is required' }, { status: 400 });
  }

  try {
    const result = await askAssistant(question, sessionId);
    return jsonWithSource(result);
  } catch (error) {
    console.error('[/api/chat] Error calling AI assistant:', error);
    return NextResponse.json(
      { error: 'Không thể lấy phản hồi AI. Vui lòng thử lại.' },
      { status: 500 },
    );
  }
}
