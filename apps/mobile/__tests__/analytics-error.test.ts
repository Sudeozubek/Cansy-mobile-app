import { ApiClientError } from '@/lib/api-request';
import { getAnalyticsErrorCode } from '@/lib/analytics-error';

describe('getAnalyticsErrorCode', () => {
  it('maps ApiClientError to api status code', () => {
    const error = new ApiClientError(422, {
      error: { code: 'VALIDATION_ERROR', message: 'Invalid' },
    });

    expect(getAnalyticsErrorCode(error)).toBe('api_422');
  });

  it('maps AbortError to timeout', () => {
    const error = new Error('Aborted');
    error.name = 'AbortError';

    expect(getAnalyticsErrorCode(error)).toBe('timeout');
  });

  it('maps generic errors to client_error', () => {
    expect(getAnalyticsErrorCode(new Error('boom'))).toBe('client_error');
  });

  it('maps unknown values to unknown', () => {
    expect(getAnalyticsErrorCode(null)).toBe('unknown');
  });
});
