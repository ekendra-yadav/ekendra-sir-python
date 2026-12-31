import { ApiError, normalizeError, requireClient } from './client.js';

export const QUIZ_ATTEMPT_FIELDS = 'id, user_id, quiz_type, topic, score, total_questions, created_at';

export function summarizeQuizAttempts(attempts = []) {
  const list = Array.isArray(attempts) ? attempts : [];
  const topicAttempts = list.filter((a) => a.quiz_type === 'topic');
  const fullAttempts = list.filter((a) => a.quiz_type === 'full');
  const topicCorrect = topicAttempts.reduce((sum, a) => sum + (a.score || 0), 0);
  const topicAccuracy = topicAttempts.length
    ? Math.round((topicCorrect / topicAttempts.length) * 100)
    : null;

  const bestFull = fullAttempts.reduce((best, a) => {
    const pct = a.total_questions ? Math.round((a.score / a.total_questions) * 100) : 0;
    if (!best || pct > best.pct) {
      return { score: a.score, total: a.total_questions, pct };
    }
    return best;
  }, null);

  return {
    totalAttempts: list.length,
    topicAccuracy,
    bestFull,
    fullCount: fullAttempts.length,
  };
}

export const quizzesApi = {
  async saveAttempt({ userId, quizType, topic, score, totalQuestions }) {
    if (!userId) {
      return { data: null, error: new ApiError('You must be logged in to save quiz scores.') };
    }
    if (quizType !== 'topic' && quizType !== 'full') {
      return { data: null, error: new ApiError('Invalid quiz type.') };
    }
    if (
      !Number.isInteger(score) ||
      !Number.isInteger(totalQuestions) ||
      totalQuestions <= 0 ||
      score < 0 ||
      score > totalQuestions
    ) {
      return { data: null, error: new ApiError('Invalid quiz score values.') };
    }

    try {
      const client = requireClient();
      const { data, error } = await client
        .from('quiz_attempts')
        .insert({
          user_id: userId,
          quiz_type: quizType,
          topic: topic || null,
          score,
          total_questions: totalQuestions,
        })
        .select(QUIZ_ATTEMPT_FIELDS)
        .single();

      if (error) {
        return {
          data: null,
          error: normalizeError(error, 'Could not save your quiz score. Please try again.'),
        };
      }
      return { data, error: null };
    } catch (error) {
      return { data: null, error: normalizeError(error) };
    }
  },

  async getTopicStats(userId, topic) {
    if (!userId || !topic) {
      return { data: { attempts: 0, best: 0 }, error: null };
    }
    try {
      const client = requireClient();
      const { data, error } = await client
        .from('quiz_attempts')
        .select('score')
        .eq('user_id', userId)
        .eq('quiz_type', 'topic')
        .eq('topic', topic);

      if (error) {
        return {
          data: { attempts: 0, best: 0 },
          error: normalizeError(error, 'Could not load topic stats.'),
        };
      }
      const rows = data || [];
      const best = rows.reduce((max, row) => Math.max(max, row.score || 0), 0);
      return { data: { attempts: rows.length, best }, error: null };
    } catch (error) {
      return { data: { attempts: 0, best: 0 }, error: normalizeError(error) };
    }
  },

  async getUserHistory(userId, { limit = 100 } = {}) {
    if (!userId) return { data: [], error: null };
    try {
      const client = requireClient();
      const { data, error } = await client
        .from('quiz_attempts')
        .select('id, quiz_type, topic, score, total_questions, created_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) {
        return {
          data: [],
          error: normalizeError(error, 'Could not load your quiz history right now.'),
        };
      }
      return { data: data || [], error: null };
    } catch (error) {
      return { data: [], error: normalizeError(error) };
    }
  },
};
