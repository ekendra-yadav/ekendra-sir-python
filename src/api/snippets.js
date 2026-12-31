import { ApiError, normalizeError, requireClient } from './client.js';

const SNIPPET_FIELDS = 'id, user_id, lesson_id, topic, code, updated_at';

export const snippetsApi = {
  async getForLesson(userId, lessonId) {
    if (!userId || !lessonId) return { data: null, error: null };
    try {
      const client = requireClient();
      const { data, error } = await client
        .from('code_snippets')
        .select(SNIPPET_FIELDS)
        .eq('user_id', userId)
        .eq('lesson_id', lessonId)
        .maybeSingle();

      if (error) {
        return { data: null, error: normalizeError(error, 'Could not load saved code.') };
      }
      return { data, error: null };
    } catch (error) {
      return { data: null, error: normalizeError(error) };
    }
  },

  async saveForLesson({ userId, lessonId, topic, code }) {
    if (!userId || !lessonId) {
      return { data: null, error: new ApiError('You must be signed in to save code.') };
    }
    if (typeof code !== 'string' || code.length > 50000) {
      return { data: null, error: new ApiError('Code must be under 50KB.') };
    }

    try {
      const client = requireClient();
      const { data, error } = await client
        .from('code_snippets')
        .upsert(
          {
            user_id: userId,
            lesson_id: lessonId,
            topic: (topic || '').slice(0, 200),
            code,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id,lesson_id' }
        )
        .select(SNIPPET_FIELDS)
        .single();

      if (error) {
        return { data: null, error: normalizeError(error, 'Could not save your code.') };
      }
      return { data, error: null };
    } catch (error) {
      return { data: null, error: normalizeError(error) };
    }
  },

  async deleteForLesson(userId, lessonId) {
    if (!userId || !lessonId) return { error: null };
    try {
      const client = requireClient();
      const { error } = await client
        .from('code_snippets')
        .delete()
        .eq('user_id', userId)
        .eq('lesson_id', lessonId);

      if (error) {
        return { error: normalizeError(error, 'Could not remove saved code.') };
      }
      return { error: null };
    } catch (error) {
      return { error: normalizeError(error) };
    }
  },
};
