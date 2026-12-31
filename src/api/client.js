import { isSupabaseConfigured, supabase } from '../lib/supabase.js';

export const isApiConfigured = isSupabaseConfigured;

export class ApiError extends Error {
  constructor(message, { code = 'API_ERROR', status = null, cause = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
    this.cause = cause;
  }
}

const FRIENDLY_ERROR_MESSAGES = {
  'Invalid login credentials': 'Wrong email or password. Please try again.',
  'Email not confirmed': 'Please confirm your email address before logging in.',
  'User already registered': 'An account with this email already exists. Try logging in instead.',
  'Failed to fetch': 'Network error. Please check your internet connection and try again.',
};

export function normalizeError(error, fallback = 'Something went wrong. Please try again.') {
  if (error instanceof ApiError) return error;

  const rawMessage = error?.message || (typeof error === 'string' ? error : '');
  const friendly = FRIENDLY_ERROR_MESSAGES[rawMessage];
  const message = friendly || rawMessage || fallback;

  return new ApiError(message, {
    code: error?.code || error?.name || 'API_ERROR',
    status: error?.status ?? error?.context?.status ?? null,
    cause: error ?? null,
  });
}

export async function normalizeFunctionError(error, fallback = 'Request failed. Please try again.') {
  if (error instanceof ApiError) return error;

  let message = error?.message || fallback;
  let status = error?.context?.status ?? null;

  if (error?.context && typeof error.context.json === 'function') {
    try {
      const payload = await error.context.json();
      if (payload?.error) message = payload.error;
    } catch {
      // Response body was not JSON; keep existing message
    }
  }

  return new ApiError(FRIENDLY_ERROR_MESSAGES[message] || message, {
    code: error?.code || 'FUNCTION_ERROR',
    status,
    cause: error ?? null,
  });
}

export function requireClient() {
  if (!isSupabaseConfigured || !supabase) {
    throw new ApiError(
      'Database is not connected yet. Check your .env file and restart the dev server.',
      { code: 'NOT_CONFIGURED' }
    );
  }
  return supabase;
}

export async function callYcaApi(subpath, { method = 'GET', body } = {}) {
  try {
    const client = requireClient();
    const { data: sessionData, error: sessionError } = await client.auth.getSession();
    if (sessionError || !sessionData?.session?.access_token) {
      return {
        data: null,
        error: new ApiError('Your session expired. Please log in again.', {
          code: 'UNAUTHORIZED',
          status: 401,
        }),
      };
    }

    const baseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '');
    const apiKey = (
      import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
      import.meta.env.VITE_SUPABASE_ANON_KEY ||
      ''
    ).trim();

    const cleanPath = subpath.startsWith('/') ? subpath : `/${subpath}`;
    const response = await fetch(`${baseUrl}/functions/v1/yca-api${cleanPath}`, {
      method,
      headers: {
        Authorization: `Bearer ${sessionData.session.access_token}`,
        apikey: apiKey,
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });

    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      return {
        data: null,
        error: new ApiError(payload?.error || `Request failed (${response.status})`, {
          code: 'API_HTTP_ERROR',
          status: response.status,
        }),
      };
    }

    return { data: payload, error: null };
  } catch (error) {
    return { data: null, error: normalizeError(error) };
  }
}
