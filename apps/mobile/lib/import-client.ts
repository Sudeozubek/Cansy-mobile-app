import type { ConfirmImportSelection } from '@cansy/validation';
import type { ApiErrorBody, ImportConfirmResponse, ImportJobPublic } from '@cansy/shared-types';
import { withAuthRetry } from '@/lib/authenticated-request';
import { ApiClientError } from '@/lib/api-request';
import { getApiBaseUrl } from '@/lib/config';

interface UploadFile {
  uri: string;
  name: string;
  type: string;
}

function parseUploadResponse(status: number, body: string): ImportJobPublic {
  let data: unknown;
  try {
    data = JSON.parse(body);
  } catch {
    throw new ApiClientError(status, {
      error: { code: 'INTERNAL_ERROR', message: 'Sunucu yanıtı okunamadı.' },
    });
  }

  if (status < 200 || status >= 300) {
    throw new ApiClientError(status, data as ApiErrorBody);
  }

  return data as ImportJobPublic;
}

async function assertFileReadable(file: UploadFile): Promise<void> {
  const fileResponse = await fetch(file.uri);
  if (!fileResponse.ok) {
    throw new ApiClientError(422, {
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Dosya okunamadı. Lütfen PDF\'i tekrar seç.',
      },
    });
  }
}

async function postMultipartImport(
  endpoint: 'pdf' | 'image',
  file: UploadFile,
  accessToken: string,
): Promise<ImportJobPublic> {
  const form = new FormData();
  form.append('file', {
    uri: file.uri,
    name: file.name,
    type: file.type,
  } as unknown as Blob);

  const controller = new AbortController();
  const timeoutMs = endpoint === 'image' ? 90_000 : 120_000;
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  let response: Response;
  try {
    response = await fetch(`${getApiBaseUrl()}/import/${endpoint}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/json',
      },
      body: form,
      signal: controller.signal,
    });
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw new ApiClientError(0, {
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Analiz çok uzun sürdü. Daha küçük bir görüntü dene veya tekrar yükle.',
        },
      });
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }

  const body = await response.text();
  return parseUploadResponse(response.status, body);
}

async function uploadImport(
  endpoint: 'pdf' | 'image',
  file: UploadFile,
): Promise<ImportJobPublic> {
  await assertFileReadable(file);
  return withAuthRetry((accessToken) => postMultipartImport(endpoint, file, accessToken));
}

export function uploadPdfImport(file: UploadFile) {
  return uploadImport('pdf', file);
}

export function uploadImageImport(file: UploadFile) {
  return uploadImport('image', file);
}

export async function confirmImportJob(
  jobId: string,
  selections: ConfirmImportSelection[],
): Promise<ImportConfirmResponse> {
  return withAuthRetry(async (accessToken) => {
    const response = await fetch(`${getApiBaseUrl()}/import/${jobId}/confirm`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ selections }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new ApiClientError(response.status, data);
    }

    return data as ImportConfirmResponse;
  });
}

export async function getImportJob(jobId: string): Promise<ImportJobPublic> {
  return withAuthRetry(async (accessToken) => {
    const response = await fetch(`${getApiBaseUrl()}/import/${jobId}`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/json',
      },
    });

    const data = await response.json();
    if (!response.ok) {
      throw new ApiClientError(response.status, data);
    }

    return data as ImportJobPublic;
  });
}
