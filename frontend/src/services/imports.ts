import { simulateLatency } from '@/lib/api';
import { BackendApiError, fetchBackend, getBackendHotelId, isBackendConfigured } from '@/lib/backend-api';
import { analysisJobs, importBatches } from '@/lib/demo-data';
import { mapBackendImportBatch, mapBackendPipelineRun, toArray, toRecord } from './backend-adapters';
import { backendResult, mockResult, type ServiceResult } from './data-source';
import type { AnalysisJob, ImportBatch, PipelineRunResult } from '@/types/schema';

export interface ReviewImportResult {
  import?: unknown;
  pipeline?: PipelineRunResult | null;
  batch?: ImportBatch;
  nextAnalysisJob?: AnalysisJob;
}

export async function getImportBatchesData(): Promise<ServiceResult<ImportBatch[]>> {
  const hotelId = getBackendHotelId();

  if (isBackendConfigured() && hotelId) {
    try {
      const data = await fetchBackend<unknown[]>(`/api/import-batches/hotels/${hotelId}`, {
        auth: true,
      });
      return backendResult(toArray(data).map(mapBackendImportBatch));
    } catch {
      // Fall through to mock data when backend is unavailable.
    }
  }

  await simulateLatency();
  return mockResult(importBatches);
}

export type ReviewImportFormat = 'json' | 'csv';

export interface ReviewImportPayload {
  format: ReviewImportFormat;
  /** Raw JSON array of reviews (json format) or raw CSV text (csv format). */
  content: string;
  /** When true, kick off the analysis pipeline after a successful import. */
  runPipeline?: boolean;
}

type ImportReviewRow = Record<string, unknown>;

type PlatformLookup = {
  defaultId: string | null;
  byCode: Map<string, string>;
};

let platformLookupPromise: Promise<PlatformLookup> | null = null;

/**
 * Sends an import payload to the backend and optionally triggers the analysis
 * pipeline. Mock fallback is reserved for an unconfigured/offline backend; a
 * backend validation error is surfaced to the caller.
 */
export async function createReviewImport(
  payload?: ReviewImportPayload,
): Promise<ServiceResult<ReviewImportResult>> {
  const hotelId = getBackendHotelId();

  if (payload && isBackendConfigured() && hotelId) {
    try {
      const importResult = await sendImport(payload);
      let pipeline: unknown = null;

      if (payload.runPipeline) {
        pipeline = await fetchBackend(`/api/pipeline/hotels/${hotelId}/run`, {
          method: 'POST',
          auth: true,
          timeoutMs: getPipelineTimeoutMs(),
        }).catch(() => null);
      }

      return backendResult({
        import: importResult,
        pipeline: pipeline ? mapBackendPipelineRun(pipeline) : null,
      });
    } catch (error) {
      if (isBackendValidationError(error)) throw error;
      // Fall through to deterministic mock data when backend is unavailable.
    }
  }

  await simulateLatency();
  return mockResult({
    batch: importBatches[0],
    nextAnalysisJob: analysisJobs[0],
  });
}

function getPipelineTimeoutMs(): number {
  const configured = Number(process.env.BACKEND_PIPELINE_TIMEOUT_MS ?? '');
  return Number.isFinite(configured) && configured > 0 ? configured : 180000;
}

async function sendImport(payload: ReviewImportPayload): Promise<unknown> {
  const rows = await normalizeImportRows(payload);

  if (payload.format === 'json') {
    return fetchBackend('/api/uploads/reviews/json-body', {
      method: 'POST',
      auth: true,
      timeoutMs: 30000,
      body: JSON.stringify(rows),
    });
  }

  const form = new FormData();
  form.append(
    'file',
    new Blob([toCsv(rows)], { type: 'text/csv' }),
    'reviews.csv',
  );

  return fetchBackend('/api/uploads/reviews/csv-file', {
    method: 'POST',
    auth: true,
    timeoutMs: 30000,
    body: form,
  });
}

async function normalizeImportRows(payload: ReviewImportPayload): Promise<ImportReviewRow[]> {
  const rows =
    payload.format === 'json'
      ? parseJsonRows(payload.content)
      : parseCsvRows(payload.content);

  if (rows.length === 0) {
    throw new BackendApiError('Import payload does not contain any review rows', 400);
  }

  return Promise.all(rows.map((row) => normalizeImportRow(row, payload.format)));
}

function parseJsonRows(content: string): ImportReviewRow[] {
  try {
    const parsed = JSON.parse(content) as unknown;
    const rows = Array.isArray(parsed) ? parsed : [parsed];
    return rows.map((row) => toRecord(row));
  } catch {
    throw new BackendApiError('Invalid JSON import payload', 400);
  }
}

function parseCsvRows(content: string): ImportReviewRow[] {
  const table = parseCsvTable(content);
  const headers = table[0]?.map((header) => header.trim()) ?? [];
  if (headers.length === 0) return [];

  return table.slice(1).map((cells) => {
    const row: ImportReviewRow = {};
    headers.forEach((header, index) => {
      if (header) row[header] = cells[index] ?? '';
    });
    return row;
  });
}

function parseCsvTable(content: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let index = 0; index < content.length; index += 1) {
    const char = content[index];
    const next = content[index + 1];

    if (char === '"') {
      if (inQuotes && next === '"') {
        cell += '"';
        index += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (char === ',' && !inQuotes) {
      row.push(cell);
      cell = '';
      continue;
    }

    if ((char === '\n' || char === '\r') && !inQuotes) {
      if (char === '\r' && next === '\n') index += 1;
      row.push(cell);
      if (row.some((value) => value.trim())) rows.push(row);
      row = [];
      cell = '';
      continue;
    }

    cell += char;
  }

  row.push(cell);
  if (row.some((value) => value.trim())) rows.push(row);

  return rows;
}

async function normalizeImportRow(
  row: ImportReviewRow,
  sourceFormat: ReviewImportFormat,
): Promise<ImportReviewRow> {
  const hotelId = getBackendHotelId();
  const platformCandidate =
    row.platformId ?? row.platformCode ?? row.platformName ?? row.platform ?? 'google';
  const platformId = await resolvePlatformId(platformCandidate);
  const rating = firstValue(row.normalizedRating, row.originalRating, row.rating);
  const reviewText = firstValue(row.reviewText, row.originalText, row.text, row.content);

  return {
    ...row,
    hotelId: firstValue(row.hotelId, hotelId),
    platformId,
    externalReviewId: firstValue(
      row.externalReviewId,
      row.id,
      `import-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    ),
    originalRating: firstValue(row.originalRating, rating),
    normalizedRating: firstValue(row.normalizedRating, rating),
    reviewText,
    processingStatus: firstValue(row.processingStatus, 'imported'),
    rawPayload: row.rawPayload ?? {
      source: `${sourceFormat}_frontend_import`,
      originalPlatformId: platformCandidate,
    },
  };
}

async function resolvePlatformId(value: unknown): Promise<string> {
  const raw = stringValue(value).trim();
  if (isNumericId(raw)) return raw;

  const fallbackId =
    process.env.BACKEND_DEMO_PLATFORM_ID?.trim() ||
    process.env.BACKEND_DEFAULT_PLATFORM_ID?.trim() ||
    null;
  const lookup = await getPlatformLookup();
  const code = normalizePlatformCode(raw);

  return lookup.byCode.get(code) ?? lookup.byCode.get('google') ?? fallbackId ?? lookup.defaultId ?? '1';
}

async function getPlatformLookup(): Promise<PlatformLookup> {
  if (!platformLookupPromise) {
    platformLookupPromise = fetchBackend<unknown[]>('/api/platforms', {
      auth: true,
    })
      .then((data) => {
        const byCode = new Map<string, string>();
        let defaultId: string | null = null;

        for (const item of toArray(data)) {
          const row = toRecord(item);
          const id = stringValue(row.id);
          if (!id) continue;
          defaultId ??= id;

          const searchable = [row.name, row.platformType, row.baseUrl]
            .map(stringValue)
            .join(' ');
          byCode.set(normalizePlatformCode(searchable), id);
        }

        if (defaultId && byCode.size === 1) {
          byCode.set('google', defaultId);
          byCode.set('booking', defaultId);
          byCode.set('agoda', defaultId);
          byCode.set('tripadvisor', defaultId);
        }

        return { defaultId, byCode };
      })
      .catch(() => ({
        defaultId: null,
        byCode: new Map<string, string>(),
      }));
  }

  return platformLookupPromise;
}

function normalizePlatformCode(value: string): string {
  const normalized = value.toLowerCase();
  if (normalized.includes('booking')) return 'booking';
  if (normalized.includes('agoda')) return 'agoda';
  if (normalized.includes('trip')) return 'tripadvisor';
  if (normalized.includes('google')) return 'google';
  return normalized.replace(/[^a-z0-9]+/g, '') || 'google';
}

function isNumericId(value: string): boolean {
  return /^\d+$/.test(value);
}

function firstValue(...values: unknown[]): unknown {
  return values.find((value) => value !== undefined && value !== null && String(value).trim() !== '') ?? '';
}

function stringValue(value: unknown): string {
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'bigint') return String(value);
  return '';
}

function toCsv(rows: ImportReviewRow[]): string {
  const headers = [
    'hotelId',
    'platformId',
    'externalReviewId',
    'authorName',
    'authorProfileUrl',
    'originalRating',
    'normalizedRating',
    'ratingScaleMin',
    'ratingScaleMax',
    'reviewTitle',
    'reviewText',
    'language',
    'travelerType',
    'roomType',
    'stayDate',
    'reviewDate',
    'sourceUrl',
    'processingStatus',
    'isDuplicate',
  ];

  return [
    headers.join(','),
    ...rows.map((row) => headers.map((header) => csvCell(row[header])).join(',')),
  ].join('\n');
}

function csvCell(value: unknown): string {
  const text = typeof value === 'object' && value !== null ? JSON.stringify(value) : String(value ?? '');
  return `"${text.replace(/"/g, '""')}"`;
}

function isBackendValidationError(error: unknown): boolean {
  return error instanceof BackendApiError && typeof error.status === 'number';
}
