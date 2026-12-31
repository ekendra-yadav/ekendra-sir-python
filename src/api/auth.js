import { isApiConfigured, normalizeError, requireClient } from './client.js';

export const authApi = {
  isConfigured: isApiConfigured,

  async getSession() {
    if (!isApiConfigured) return { session: null, error: null };
    try {
      const client = requireClient();
      const { data, error } = await client.auth.getSession();
      if (error) return { session: null, error: normalizeError(error, 'Could not verify your session.') };
      return { session: data?.session || null, error: null };
    } catch (error) {
      return { session: null, error: normalizeError(error) };
    }
  },

  onAuthStateChange(callback) {
    if (!isApiConfigured) return { unsubscribe: () => {} };
    const client = requireClient();
    const { data } = client.auth.onAuthStateChange((event, session) => {
      callback(event, session || null);
    });
    return { unsubscribe: () => data?.subscription?.unsubscribe() };
  },

  async signUp({ fullName, email, password }) {
    try {
      const client = requireClient();
      const cleanName = fullName.trim();
      const cleanEmail = email.trim().toLowerCase();

      const { data, error } = await client.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: { full_name: cleanName },
        },
      });

      if (error) {
        return { data: null, error: normalizeError(error, 'Could not create your account.') };
      }
      return { data, error: null };
    } catch (error) {
      return { data: null, error: normalizeError(error) };
    }
  },

  async signIn({ email, password }) {
    try {
      const client = requireClient();
      const { data, error } = await client.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });

      if (error) {
        return { data: null, error: normalizeError(error, 'Could not log you in.') };
      }
      return { data, error: null };
    } catch (error) {
      return { data: null, error: normalizeError(error) };
    }
  },

  async signOut() {
    if (!isApiConfigured) return { error: null };
    try {
      const client = requireClient();
      const { error } = await client.auth.signOut();
      if (error) return { error: normalizeError(error, 'Could not log out cleanly.') };
      return { error: null };
    } catch (error) {
      return { error: normalizeError(error) };
    }
  },
};
