import React, { useState } from 'react';
import { quizData } from '../data/quizData.js';

function Question({ data: [q, right, a, b], n, onResult }) {
  const [pick, setPick] = useState(null);
  const options = [right, a, b];
  const shift = q.length % 3;
  const ordered = [...options.slice(shift), ...options.slice(0, shift)];
  return <div className="quiz-q"><b>{n ? `${n}. ` : ''}{q}</b>
    {ordered.map((o) => <button key={o} disabled={pick !== null} className={pick === null ? '' : o === right ? 'right' : o === pick ? 'wrong' : ''} onClick={() => { setPick(o); onResult?.(o === right); }}>{o}</button>)}
    {pick !== null && <p>{pick === right ? 'Correct! Well done.' : `Not quite. Correct answer: ${right}`}</p>}
    {pick !== null && !onResult && <button onClick={() => setPick(null)}>Try again</button>}
  </div>;
}

function FullQuiz() {
  const [set] = useState(() => Object.values(quizData).sort(() => Math.random() - 0.5).slice(0, 25));
  const [results, setResults] = useState([]);
  return <div>{set.map((d, i) => <Question key={d[0]} data={d} n={i + 1} onResult={(ok) => setResults((r) => [...r, ok])}/>)}
    <b>Score: {results.filter(Boolean).length} / 25 ({results.length} answered)</b></div>;
}

export default function Quiz({ topic }) {
  const [full, setFull] = useState(false);
  if (!quizData[topic]) return null;
  return <section className="docs-content-section" id="quiz">
    <h2>Exercise</h2>
    <Question data={quizData[topic]}/>
    <button className="primary-btn" onClick={() => setFull(!full)}>{full ? 'Close the quiz' : 'Take the Python Quiz (25 questions) »'}</button>
    {full && <FullQuiz/>}
  </section>;
}
