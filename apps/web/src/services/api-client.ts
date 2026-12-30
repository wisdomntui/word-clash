export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details: unknown[];

  constructor(
    status: number,
    code: string,
    message: string,
    details: unknown[] = [],
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export interface ApiRequestOptions {
  /** When false, omit Authorization even if a token is available (default true). */
  auth?: boolean;
}

export interface ApiClient {
  get<T>(path: string, options?: ApiRequestOptions): Promise<T>;
  post<T>(
    path: string,
    body?: unknown,
    options?: ApiRequestOptions,
  ): Promise<T>;
  patch<T>(
    path: string,
    body?: unknown,
    options?: ApiRequestOptions,
  ): Promise<T>;
}

export interface CreateApiClientOptions {
  baseUrl: string;
  getToken?: () => string | null | undefined;
}

function buildHeaders(
  body: unknown,
  token: string | null | undefined,
  useAuth: boolean,
): Headers {
  const headers = new Headers();
  if (body !== undefined) {
    headers.set('Content-Type', 'application/json');
  }
  if (useAuth && token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  return headers;
}

async function parseApiError(
  response: Response,
): Promise<ApiError> {
  const payload: unknown = await response.json().catch(() => null);
  if (
    payload &&
    typeof payload === 'object' &&
    'error' in payload &&
    payload.error &&
    typeof payload.error === 'object'
  ) {
    const error = payload.error as Record<string, unknown>;
    return new ApiError(
      response.status,
      typeof error.code === 'string' ? error.code : 'REQUEST_FAILED',
      typeof error.message === 'string' ? error.message : response.statusText,
      Array.isArray(error.details) ? error.details : [],
    );
  }
  return new ApiError(
    response.status,
    'REQUEST_FAILED',
    response.statusText || 'Request failed',
  );
}

export function createApiClient(options: CreateApiClientOptions): ApiClient {
  const baseUrl = options.baseUrl.replace(/\/$/, '');

  async function request<T>(
    method: string,
    path: string,
    body?: unknown,
    requestOptions?: ApiRequestOptions,
  ): Promise<T> {
    const useAuth = requestOptions?.auth !== false;
    const token = options.getToken?.() ?? null;
    const response = await fetch(`${baseUrl}${path}`, {
      method,
      headers: buildHeaders(body, token, useAuth),
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    if (response.status === 204) {
      return undefined as T;
    }

    const isJson =
      response.headers.get('content-type')?.includes('application/json') ??
      false;

    if (!response.ok) {
      if (isJson) {
        throw await parseApiError(response);
      }
      throw new ApiError(
        response.status,
        'REQUEST_FAILED',
        response.statusText || 'Request failed',
      );
    }

    if (!isJson) {
      return undefined as T;
    }

    return (await response.json()) as T;
  }

  return {
    get: (path, requestOptions) => request('GET', path, undefined, requestOptions),
    post: (path, body, requestOptions) =>
      request('POST', path, body, requestOptions),
    patch: (path, body, requestOptions) =>
      request('PATCH', path, body, requestOptions),
  };
}