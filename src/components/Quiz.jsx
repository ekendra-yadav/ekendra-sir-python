import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2, RotateCcw, Trophy } from 'lucide-react';
import { quizData } from '../data/quizData.js';
import { useAuth } from '../context/AuthContext.jsx';
import { quizzesApi } from '../api/index.js';

function Question({ data: [q, right, a, b], n, onResult, disabled, pick, onPick }) {
  const [localPick, setLocalPick] = useState(null);
  const activePick = pick !== undefined ? pick : localPick;
  const options = [right, a, b];
  const shift = q.length % 3;
  const ordered = [...options.slice(shift), ...options.slice(0, shift)];

  const handleSelect = (option) => {
    if (activePick !== null || disabled) return;
    if (onPick) onPick(option);
    else setLocalPick(option);
    onResult?.(option === right);
  };

  return (
    <div className="quiz-q">
      <b>
        {n ? `${n}. ` : ''}
        {q}
      </b>
      {ordered.map((o) => (
        <button
          key={o}
          type="button"
          disabled={activePick !== null || disabled}
          className={activePick === null ? '' : o === right ? 'right' : o === activePick ? 'wrong' : ''}
          onClick={() => handleSelect(o)}
        >
          {o}
        </button>
      ))}
      {activePick !== null && (
        <p className={activePick === right ? 'quiz-feedback right' : 'quiz-feedback wrong'}>
          {activePick === right ? 'Correct! Well done.' : `Not quite. Correct answer: ${right}`}
        </p>
      )}
      {activePick !== null && !onResult && (
        <button type="button" className="quiz-retry-btn" onClick={() => setLocalPick(null)}>
          Try again
        </button>
      )}
    </div>
  );
}

function buildShuffledQuiz() {
  return Object.values(quizData)
    .sort(() => Math.random() - 0.5)
    .slice(0, 25);
}

function FullQuiz({ userId }) {
  const [questions, setQuestions] = useState(() => buildShuffledQuiz());
  const [picks, setPicks] = useState({});
  const [correctMap, setCorrectMap] = useState({});
  const [saving, setSaving] = useState(false);
  const [savedScore, setSavedScore] = useState(null);
  const [saveError, setSaveError] = useState('');
  const savedRef = useRef(false);

  const total = questions.length;
  const answered = Object.keys(correctMap).length;
  const score = Object.values(correctMap).filter(Boolean).length;

  const saveAttempt = useCallback(
    async (finalScore, finalTotal) => {
      if (!userId || savedRef.current) return;
      savedRef.current = true;
      setSaving(true);
      setSaveError('');

      const { error } = await quizzesApi.saveAttempt({
        userId,
        quizType: 'full',
        topic: 'Full Python Quiz (25 questions)',
        score: finalScore,
        totalQuestions: finalTotal,
      });

      if (error) {
        console.error('Failed to save full quiz attempt:', error);
        savedRef.current = false;
        setSaveError(error.message);
      } else {
        setSavedScore({ score: finalScore, total: finalTotal });
      }
      setSaving(false);
    },
    [userId]
  );

  useEffect(() => {
    if (answered === total && total > 0 && !savedRef.current) {
      saveAttempt(score, total);
    }
  }, [answered, total, score, saveAttempt]);

  const handleRetake = () => {
    savedRef.current = false;
    setQuestions(buildShuffledQuiz());
    setPicks({});
    setCorrectMap({});
    setSavedScore(null);
    setSaveError('');
    setSaving(false);
  };

  return (
    <div className="full-quiz-wrap">
      <div className="full-quiz-bar">
        <div>
          <Trophy size={16} />
          <b>
            Score: {score} / {total}
          </b>
          <span>({answered} answered)</span>
        </div>
        <div className="full-quiz-bar-actions">
          {!savedScore && answered > 0 && answered < total && (
            <button
              type="button"
              className="quiz-save-btn"
              onClick={() => saveAttempt(score, total)}
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Finish & save score'}
            </button>
          )}
          <button type="button" className="quiz-retake-btn" onClick={handleRetake}>
            <RotateCcw size={13} /> Retake
          </button>
        </div>
      </div>

      {savedScore && (
        <div className="auth-alert success quiz-save-banner" role="status">
          <CheckCircle2 size={16} />
          <span>
            Quiz score saved to your account: <strong>{savedScore.score}/{savedScore.total}</strong> (
            {Math.round((savedScore.score / savedScore.total) * 100)}%). Check <b>My achievements</b>{' '}
            to view your full history!
          </span>
        </div>
      )}

      {saveError && (
        <div className="auth-alert error quiz-save-banner" role="alert">
          <span>{saveError}</span>
        </div>
      )}

      {questions.map((d, i) => (
        <Question
          key={d[0]}
          data={d}
          n={i + 1}
          pick={picks[d[0]] ?? null}
          onPick={(option) => setPicks((prev) => ({ ...prev, [d[0]]: option }))}
          onResult={(ok) => setCorrectMap((prev) => ({ ...prev, [d[0]]: ok }))}
          disabled={Boolean(savedScore)}
        />
      ))}

      <div className="full-quiz-footer">
        <b>
          Final Score: {score} / {total} ({Math.round((score / total) * 100)}%)
        </b>
        {saving && <span className="quiz-saving-note">Saving score to Supabase...</span>}
      </div>
    </div>
  );
}

export default function Quiz({ topic }) {
  const { user } = useAuth();
  const [full, setFull] = useState(false);
  const [topicPick, setTopicPick] = useState(null);
  const [topicStatus, setTopicStatus] = useState('');
  const [topicStats, setTopicStats] = useState({ attempts: 0, best: 0 });

  useEffect(() => {
    setTopicPick(null);
    setTopicStatus('');
    if (!user?.id || !topic) {
      setTopicStats({ attempts: 0, best: 0 });
      return undefined;
    }

    let active = true;
    quizzesApi.getTopicStats(user.id, topic).then(({ data, error }) => {
      if (!active || error) return;
      setTopicStats(data);
    });

    return () => {
      active = false;
    };
  }, [user?.id, topic]);

  if (!quizData[topic]) return null;

  const handleTopicResult = async (ok) => {
    if (!user?.id) return;
    setTopicStatus('Saving result...');

    const { error } = await quizzesApi.saveAttempt({
      userId: user.id,
      quizType: 'topic',
      topic,
      score: ok ? 1 : 0,
      totalQuestions: 1,
    });

    if (error) {
      console.error('Failed to save topic quiz attempt:', error);
      setTopicStatus('Could not save result.');
    } else {
      setTopicStats((prev) => ({
        attempts: prev.attempts + 1,
        best: Math.max(prev.best, ok ? 1 : 0),
      }));
      setTopicStatus('Saved to your account');
    }
  };

  return (
    <section className="docs-content-section" id="quiz">
      <div className="quiz-section-head">
        <h2>Exercise</h2>
        {topicStats.attempts > 0 && (
          <span className="quiz-topic-stat">
            Attempts: {topicStats.attempts} · Best: {topicStats.best}/1
          </span>
        )}
      </div>
      <Question
        data={quizData[topic]}
        pick={topicPick}
        onPick={setTopicPick}
        onResult={handleTopicResult}
      />
      <div className="quiz-inline-actions">
        {topicPick !== null && (
          <button
            type="button"
            className="quiz-retry-btn"
            onClick={() => {
              setTopicPick(null);
              setTopicStatus('');
            }}
          >
            <RotateCcw size={13} /> Try again
          </button>
        )}
        {topicStatus && (
          <span className={`quiz-status-note ${topicStatus.startsWith('Could') ? 'error' : ''}`}>
            {topicStatus === 'Saved to your account' && <CheckCircle2 size={13} />}
            {topicStatus}
          </span>
        )}
      </div>

      <button type="button" className="primary-btn quiz-launch-full" onClick={() => setFull(!full)}>
        {full ? 'Close the quiz' : 'Take the Python Quiz (25 questions) »'}
      </button>
      {full && <FullQuiz userId={user?.id} />}
    </section>
  );
}
