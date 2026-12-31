import React, { useEffect, useState } from 'react';
import { BookOpen, CheckCircle2, Lightbulb, MessageCircle, Send, X } from 'lucide-react';
import { getLessonContent } from '../data/lessonContent.js';
import { useAuth } from '../context/AuthContext.jsx';
import { questionsApi } from '../api/index.js';

export default function TutorWidget({ lesson }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [myQuestions, setMyQuestions] = useState([]);

  const content = lesson ? getLessonContent(lesson.topic, lesson.moduleId) : null;
  const tip = content?.analogy || 'Take one idea at a time. Read the explanation, try the example, and change one small thing to see what happens.';
  const reminder = content?.explain?.[0] || 'You do not need to memorise code. Focus on understanding what each instruction does.';

  useEffect(() => {
    if (!open || !user?.id) return undefined;
    let active = true;
    questionsApi.listMine(user.id, { limit: 5 }).then(({ data, error }) => {
      if (!active || error) return;
      setMyQuestions(data);
    });
    return () => { active = false; };
  }, [open, user?.id]);

  const handleAsk = async (e) => {
    e.preventDefault();
    if (!user?.id || sending) return;
    setFeedback(null);
    setSending(true);
    const { data, error } = await questionsApi.ask({
      userId: user.id,
      lessonId: lesson?.id || null,
      topic: lesson?.topic || 'General Python',
      question,
    });
    if (error) {
      setFeedback({ type: 'error', text: error.message });
    } else if (data) {
      setQuestion('');
      setMyQuestions((prev) => [data, ...prev].slice(0, 5));
      setFeedback({ type: 'success', text: 'Sent to Ekendra Sir!' });
    }
    setSending(false);
  };

  return (
    <div className={`tutor-widget ${open ? 'is-open' : ''}`}>
      {open && (
        <section className="tutor-popover" aria-label="Ekendra Sir's learning tip">
          <div className="tutor-popover-head">
            <span><MessageCircle size={15}/> EKENDRA SIR · YOUR TUTOR</span>
            <button onClick={() => setOpen(false)} aria-label="Close tutor tip"><X size={17}/></button>
          </div>
          <div className="tutor-popover-person">
            <img src="/assets/mentor/ekendra-sir-avatar.png" alt="Ekendra Sir"/>
            <div><b>Hi, I&apos;m Ekendra Sir!</b><small>Need help? Check the hint or send me a question.</small></div>
          </div>
          <div className="tutor-tip-block">
            <span><Lightbulb size={15}/> A simple way to think about it</span>
            <p>{tip}</p>
          </div>
          {lesson && (
            <div className="tutor-tip-block tutor-current-tip">
              <span><BookOpen size={15}/> Remember this</span>
              <p>{reminder}</p>
            </div>
          )}

          {user?.id && (
            <form className="tutor-ask-form" onSubmit={handleAsk}>
              <label htmlFor="tutor-question-input">Ask Ekendra Sir directly</label>
              <textarea
                id="tutor-question-input"
                rows={2}
                placeholder={lesson ? `Ask about "${lesson.topic}"...` : 'Write your Python question...'}
                value={question}
                onChange={(e) => { setQuestion(e.target.value); if (feedback) setFeedback(null); }}
              />
              {feedback && (
                <div className={`tutor-feedback ${feedback.type}`}>
                  {feedback.type === 'success' && <CheckCircle2 size={12}/>}
                  <span>{feedback.text}</span>
                </div>
              )}
              <button type="submit" className="tutor-got-it tutor-send-btn" disabled={sending || question.trim().length < 4}>
                <Send size={13}/> {sending ? 'Sending...' : 'Send question'}
              </button>
            </form>
          )}

          {myQuestions.length > 0 && (
            <div className="tutor-my-questions">
              <b>Your recent questions</b>
              {myQuestions.slice(0, 3).map((q) => (
                <div className="tutor-q-item" key={q.id}>
                  <p>{q.question}</p>
                  {q.status === 'answered' && q.answer ? (
                    <div className="tutor-q-reply"><strong>Sir:</strong> {q.answer}</div>
                  ) : (
                    <small>Waiting for Ekendra Sir&apos;s reply...</small>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}
      <button className="tutor-launcher" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-label={open ? 'Close Ekendra Sir tutor' : 'Ask Ekendra Sir for a hint'}>
        <img src="/assets/mentor/ekendra-sir-avatar.png" alt=""/>
        <span className="tutor-launcher-label">Ask Ekendra Sir</span>
        <i/>
      </button>
    </div>
  );
}
