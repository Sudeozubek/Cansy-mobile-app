import { ApiClientError } from '@/lib/api-request';

export function getAnalyticsErrorCode(error: unknown): string {
  if (error instanceof ApiClientError) {
    return `api_${error.status}`;
  }

  if (error instanceof Error) {
    if (error.name === 'AbortError') {
      return 'timeout';
    }
    return 'client_error';
  }

  return 'unknown';
}
