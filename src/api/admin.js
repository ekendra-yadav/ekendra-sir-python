import { ApiError, callYcaApi, normalizeError, requireClient } from './client.js';
import { PROFILE_FIELDS, normalizeProfile } from './profiles.js';
import { QUIZ_ATTEMPT_FIELDS } from './quizzes.js';

export const adminApi = {
  async listProfiles() {
    try {
      const client = requireClient();
      const { data, error } = await client
        .from('profiles')
        .select(PROFILE_FIELDS)
        .order('created_at', { ascending: false });

      if (error) {
        return {
          data: [],
          error: normalizeError(
            error,
            'Could not load users from Supabase. Verify your admin role and RLS policies.'
          ),
        };
      }
      return { data: (data || []).map(normalizeProfile), error: null };
    } catch (error) {
      return { data: [], error: normalizeError(error) };
    }
  },

  async listQuizAttempts({ limit = 500 } = {}) {
    try {
      const client = requireClient();
      const { data, error } = await client
        .from('quiz_attempts')
        .select(QUIZ_ATTEMPT_FIELDS)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) {
        return {
          data: [],
          error: normalizeError(error, 'Could not load quiz attempts from Supabase.'),
        };
      }
      return { data: data || [], error: null };
    } catch (error) {
      return { data: [], error: normalizeError(error) };
    }
  },

  async fetchDashboardData() {
    const { data, error } = await callYcaApi('/admin/overview', { method: 'GET' });
    if (!error && data) {
      return {
        users: (data.users || []).map(normalizeProfile),
        attempts: data.attempts || [],
        questions: data.questions || [],
        announcements: data.announcements || [],
        auditLogs: data.auditLogs || [],
        snippetCounts: data.snippetCounts || {},
        usersError: null,
        attemptsError: null,
      };
    }

    // Fallback to direct RLS queries if Edge Function is temporarily unreachable
    const [profilesRes, quizzesRes] = await Promise.all([
      adminApi.listProfiles(),
      adminApi.listQuizAttempts(),
    ]);

    return {
      users: profilesRes.data,
      attempts: quizzesRes.data,
      questions: [],
      announcements: [],
      auditLogs: [],
      snippetCounts: {},
      usersError: profilesRes.error || error,
      attemptsError: quizzesRes.error,
    };
  },

  async resetStudentProgress(userId) {
    if (!userId) {
      return { data: null, error: new ApiError('A valid student ID is required.') };
    }
    return callYcaApi(`/admin/users/${encodeURIComponent(userId)}/reset-progress`, {
      method: 'POST',
    });
  },

  async removeStudent(userId) {
    if (!userId) {
      return { data: null, error: new ApiError('A valid student ID is required.') };
    }
    return callYcaApi(`/admin/users/${encodeURIComponent(userId)}`, {
      method: 'DELETE',
    });
  },
};
