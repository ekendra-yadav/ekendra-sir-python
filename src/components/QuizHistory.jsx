import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Award, CheckCircle2, RefreshCw, Target, Trophy } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { quizzesApi, summarizeQuizAttempts } from '../api/index.js';

function formatDateTime(iso) {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function QuizHistory({ onStatsChange }) {
  const { user } = useAuth();
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAttempts = useCallback(async () => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');

    const { data, error: fetchError } = await quizzesApi.getUserHistory(user.id, { limit: 100 });

    if (fetchError) {
      console.error('Failed to load quiz history:', fetchError);
      setError(fetchError.message);
      setAttempts([]);
    } else {
      setAttempts(data);
    }
    setLoading(false);
  }, [user?.id]);

  useEffect(() => {
    fetchAttempts();
  }, [fetchAttempts]);

  const stats = useMemo(() => summarizeQuizAttempts(attempts), [attempts]);

  useEffect(() => {
    onStatsChange?.(stats);
  }, [stats, onStatsChange]);

  return (
    <section className="quiz-history-section">
      <div className="quiz-history-head">
        <div>
          <div className="eyebrow">SAVED IN SUPABASE</div>
          <h2>My quiz history</h2>
          <p>Every topic exercise and 25-question Python quiz you complete is saved here.</p>
        </div>
        <button
          type="button"
          className="admin-ghost-btn"
          onClick={fetchAttempts}
          disabled={loading}
        >
          <RefreshCw size={14} className={loading ? 'spin' : ''} /> Refresh
        </button>
      </div>

      <div className="quiz-history-stats">
        <div className="stat-card">
          <span className="stat-icon violet">
            <Target size={16} />
          </span>
          <strong>{stats.totalAttempts}</strong>
          <b>Total quiz attempts</b>
          <small>Topic exercises & full quizzes</small>
        </div>
        <div className="stat-card">
          <span className="stat-icon green">
            <CheckCircle2 size={16} />
          </span>
          <strong>{stats.topicAccuracy === null ? '—' : `${stats.topicAccuracy}%`}</strong>
          <b>Topic accuracy</b>
          <small>Across single-topic exercises</small>
        </div>
        <div className="stat-card">
          <span className="stat-icon violet">
            <Trophy size={16} />
          </span>
          <strong>
            {stats.bestFull ? `${stats.bestFull.score}/${stats.bestFull.total}` : '—'}
          </strong>
          <b>Best 25-Q Quiz score</b>
          <small>
            {stats.bestFull ? `${stats.bestFull.pct}% high score` : 'Take a full quiz in any lesson'}
          </small>
        </div>
      </div>

      <div className="admin-table-card">
        {error && <div className="auth-alert error admin-inline-alert">{error}</div>}
        {loading ? (
          <div className="admin-empty-state">Loading your quiz history...</div>
        ) : attempts.length === 0 ? (
          <div className="admin-empty-state">
            <Award size={26} />
            <p>No quiz attempts yet. Open any Python lesson and try its Exercise!</p>
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Topic</th>
                  <th>Score</th>
                  <th>Result</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {attempts.map((a) => {
                  const pct = a.total_questions ? Math.round((a.score / a.total_questions) * 100) : 0;
                  const passed = pct >= 60;
                  return (
                    <tr key={a.id}>
                      <td>
                        <span className={`quiz-type-badge ${a.quiz_type}`}>
                          {a.quiz_type === 'full' ? '25-Q Quiz' : 'Topic'}
                        </span>
                      </td>
                      <td>
                        <strong>{a.topic || 'Python Quiz'}</strong>
                      </td>
                      <td>
                        {a.score} / {a.total_questions}
                      </td>
                      <td>
                        <span className={`score-pill ${passed ? 'pass' : 'retry'}`}>{pct}%</span>
                      </td>
                      <td>{formatDateTime(a.created_at)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
