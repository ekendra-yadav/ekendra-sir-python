import { normalizeError, requireClient } from './client.js';

export const PROFILE_FIELDS =
  'id, full_name, email, role, completed_lessons, created_at, last_seen_at';

export function normalizeProfile(row) {
  if (!row) return null;
  return {
    ...row,
    completed_lessons: Array.isArray(row.completed_lessons) ? row.completed_lessons : [],
  };
}

export const profilesApi = {
  async getById(userId) {
    try {
      const client = requireClient();
      const { data, error } = await client
        .from('profiles')
        .select(PROFILE_FIELDS)
        .eq('id', userId)
        .maybeSingle();

      if (error) {
        return {
          data: null,
          error: normalizeError(
            error,
            'Could not load your account profile. Make sure the Supabase schema is up to date.'
          ),
        };
      }
      return { data: normalizeProfile(data), error: null };
    } catch (error) {
      return { data: null, error: normalizeError(error) };
    }
  },

  async createStudentProfile({ id, fullName, email }) {
    try {
      const client = requireClient();
      const { data, error } = await client
        .from('profiles')
        .insert({
          id,
          full_name: fullName,
          email,
          role: 'student',
          completed_lessons: [],
        })
        .select(PROFILE_FIELDS)
        .single();

      if (error) {
        return {
          data: null,
          error: normalizeError(error, 'Could not create your profile record.'),
        };
      }
      return { data: normalizeProfile(data), error: null };
    } catch (error) {
      return { data: null, error: normalizeError(error) };
    }
  },

  async touchLastSeen(userId) {
    try {
      const client = requireClient();
      const { error } = await client
        .from('profiles')
        .update({ last_seen_at: new Date().toISOString() })
        .eq('id', userId);

      if (error) return { error: normalizeError(error, 'Could not update last active time.') };
      return { error: null };
    } catch (error) {
      return { error: normalizeError(error) };
    }
  },

  async updateCompletedLessons(userId, lessonIds) {
    try {
      const client = requireClient();
      const unique = Array.from(new Set(lessonIds));
      const { error } = await client
        .from('profiles')
        .update({
          completed_lessons: unique,
          last_seen_at: new Date().toISOString(),
        })
        .eq('id', userId);

      if (error) {
        return {
          data: null,
          error: normalizeError(error, 'Could not save your progress to the database.'),
        };
      }
      return { data: unique, error: null };
    } catch (error) {
      return { data: null, error: normalizeError(error) };
    }
  },
};
