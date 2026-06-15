import { NextResponse } from 'next/server';
import { askAssistant } from '@/services/chat';
import { jsonWithSource } from '@/services/data-source';

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { question?: unknown } | null;
  const question = typeof body?.question === 'string' ? body.question.trim() : '';

  if (!question) {
    return NextResponse.json({ error: 'Question is required' }, { status: 400 });
  }

  try {
    const result = await askAssistant(question);
    return jsonWithSource(result);
  } catch {
    return NextResponse.json(
      { error: 'Không thể lấy phản hồi AI. Vui lòng thử lại.' },
      { status: 500 },
    );
  }
}
