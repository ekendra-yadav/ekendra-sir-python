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
