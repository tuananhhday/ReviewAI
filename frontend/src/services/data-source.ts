import { NextResponse } from 'next/server';

export type DataSource = 'backend' | 'mock';

/**
 * Wraps a service payload together with the origin of the data so callers
 * (mainly Next API routes) can expose where the response came from.
 */
export interface ServiceResult<T> {
  data: T;
  source: DataSource;
}

export function backendResult<T>(data: T): ServiceResult<T> {
  return { data, source: 'backend' };
}

export function mockResult<T>(data: T): ServiceResult<T> {
  return { data, source: 'mock' };
}

export const DATA_SOURCE_HEADER = 'x-data-source';

/**
 * Returns a JSON response whose body is the service payload and which carries
 * the `x-data-source: backend|mock` debug header.
 */
export function jsonWithSource<T>(
  result: ServiceResult<T>,
  init?: ResponseInit,
): NextResponse {
  const headers = new Headers(init?.headers);
  headers.set(DATA_SOURCE_HEADER, result.source);
  return NextResponse.json(result.data, { ...init, headers });
}
