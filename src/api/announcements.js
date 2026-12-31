import { callYcaApi, normalizeError, requireClient } from './client.js';

const ANNOUNCEMENT_FIELDS = 'id, author_id, title, body, pinned, created_at, updated_at';

export const announcementsApi = {
  async list() {
    try {
      const client = requireClient();
      const { data, error } = await client
        .from('announcements')
        .select(ANNOUNCEMENT_FIELDS)
        .order('pinned', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(30);

      if (error) {
        return { data: [], error: normalizeError(error, 'Could not load class notices.') };
      }
      return { data: data || [], error: null };
    } catch (error) {
      return { data: [], error: normalizeError(error) };
    }
  },

  async create({ title, body, pinned = false }) {
    const { data, error } = await callYcaApi('/announcements', {
      method: 'POST',
      body: { title, body, pinned },
    });
    return { data: data?.announcement || null, error };
  },

  async update(id, updates) {
    const { data, error } = await callYcaApi(`/announcements/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: updates,
    });
    return { data: data?.announcement || null, error };
  },

  async remove(id) {
    const { error } = await callYcaApi(`/announcements/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    return { error };
  },
};
