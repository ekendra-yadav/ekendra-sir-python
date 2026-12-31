import { ApiError, callYcaApi, normalizeError, requireClient } from './client.js';

const QUESTION_FIELDS =
  'id, user_id, lesson_id, topic, question, answer, status, answered_by, answered_at, created_at';

export const questionsApi = {
  async listMine(userId, { limit = 50 } = {}) {
    if (!userId) return { data: [], error: null };
    try {
      const client = requireClient();
      const { data, error } = await client
        .from('student_questions')
        .select(QUESTION_FIELDS)
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) {
        return { data: [], error: normalizeError(error, 'Could not load your questions.') };
      }
      return { data: data || [], error: null };
    } catch (error) {
      return { data: [], error: normalizeError(error) };
    }
  },

  async ask({ userId, lessonId = null, topic = null, question }) {
    if (!userId) {
      return { data: null, error: new ApiError('Please log in to ask a question.') };
    }
    const clean = (question || '').trim();
    if (clean.length < 4 || clean.length > 1000) {
      return {
        data: null,
        error: new ApiError('Please write a question between 4 and 1000 characters.'),
      };
    }

    try {
      const client = requireClient();
      const { data, error } = await client
        .from('student_questions')
        .insert({
          user_id: userId,
          lesson_id: lessonId,
          topic,
          question: clean,
          status: 'open',
        })
        .select(QUESTION_FIELDS)
        .single();

      if (error) {
        return { data: null, error: normalizeError(error, 'Could not send your question.') };
      }
      return { data, error: null };
    } catch (error) {
      return { data: null, error: normalizeError(error) };
    }
  },

  async answer(questionId, answerText) {
    const { data, error } = await callYcaApi(
      `/questions/${encodeURIComponent(questionId)}/answer`,
      {
        method: 'PATCH',
        body: { answer: answerText },
      }
    );
    return { data: data?.question || null, error };
  },

  async remove(questionId) {
    const { error } = await callYcaApi(`/questions/${encodeURIComponent(questionId)}`, {
      method: 'DELETE',
    });
    return { error };
  },
};
