import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const supabasePublishableKey = (
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  ''
).trim();

const isPlaceholder = (value) =>
  !value ||
  value.includes('YOUR_PROJECT_ID') ||
  value.includes('your-supabase-publishable-key') ||
  value.includes('your-supabase-anon-key');

export const isSupabaseConfigured =
  Boolean(supabaseUrl && supabasePublishableKey) &&
  !isPlaceholder(supabaseUrl) &&
  !isPlaceholder(supabasePublishableKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabasePublishableKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;
