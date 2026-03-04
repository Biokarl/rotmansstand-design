const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  (typeof window !== 'undefined' ? '' : 'http://localhost:3000');

const MAX_RETRIES = 3;
const INITIAL_RETRY_DELAY = 1000;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isNetworkError(error: unknown): boolean {
  if (error instanceof TypeError && error.message === 'Failed to fetch') {
    return true;
  }
  if (error instanceof Error) {
    return error.message.includes('NetworkError') || error.message.includes('fetch');
  }
  return false;
}

export interface ApiRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  idempotencyKey?: string;
  retryOnNetworkError?: boolean;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public response?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const {
    method = 'GET',
    body,
    idempotencyKey,
    retryOnNetworkError = true,
  } = options;

  let lastError: unknown;
  let attempt = 0;

  while (attempt < (retryOnNetworkError ? MAX_RETRIES : 1)) {
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };

      if (idempotencyKey) {
        headers['Idempotency-Key'] = idempotencyKey;
      }

      const response = await fetch(`${API_BASE_URL}${path}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
      });

      if (response.status === 409) {
        throw new ApiError(
          'Заявка с таким idempotency_key уже существует. Попробуйте ещё раз.',
          409,
          await response.json().catch(() => ({}))
        );
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const message =
          (errorData as { message?: string })?.message ||
          `Ошибка сервера: ${response.status}`;
        throw new ApiError(message, response.status, errorData);
      }

      if (response.status === 204) {
        return undefined as T;
      }

      return (await response.json()) as T;
    } catch (error) {
      lastError = error;

      if (error instanceof ApiError) {
        throw error;
      }

      if (isNetworkError(error) && retryOnNetworkError && attempt < MAX_RETRIES - 1) {
        attempt++;
        await sleep(INITIAL_RETRY_DELAY * Math.pow(2, attempt - 1));
        continue;
      }

      throw error;
    }
  }

  throw lastError;
}
