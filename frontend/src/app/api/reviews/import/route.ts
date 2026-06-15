import { NextRequest, NextResponse } from 'next/server';
import {
  createReviewImport,
  getImportBatchesData,
  type ReviewImportFormat,
  type ReviewImportPayload,
} from '@/services/imports';
import { jsonWithSource } from '@/services/data-source';

export async function GET() {
  try {
    const result = await getImportBatchesData();
    return jsonWithSource(result);
  } catch {
    return NextResponse.json({ error: 'Failed to fetch import batches' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const payload = await parseImportPayload(request);
    const result = await createReviewImport(payload);
    return jsonWithSource(result);
  } catch (error) {
    const status = getErrorStatus(error);
    const message = error instanceof Error ? error.message : 'Failed to create review import';
    return NextResponse.json(
      { error: 'Failed to create review import', detail: message },
      { status },
    );
  }
}

async function parseImportPayload(request: NextRequest): Promise<ReviewImportPayload> {
  const contentType = request.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) {
    throw new ImportRequestError('Expected application/json import payload');
  }

  const body = (await request.json().catch(() => {
    throw new ImportRequestError('Invalid JSON request body');
  })) as
    | {
        format?: unknown;
        content?: unknown;
        runPipeline?: unknown;
      }
    | null;
  if (!body || typeof body.content !== 'string' || !body.content.trim()) {
    throw new ImportRequestError('Import content is required');
  }

  const format: ReviewImportFormat = body.format === 'csv' ? 'csv' : 'json';
  return {
    format,
    content: body.content,
    runPipeline: body.runPipeline !== false,
  };
}

function getErrorStatus(error: unknown): number {
  const status = (error as { status?: unknown })?.status;
  return typeof status === 'number' && status >= 400 && status < 600 ? status : 500;
}

class ImportRequestError extends Error {
  readonly status = 400;
}
