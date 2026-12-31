import React, { useState } from 'react';
import { BookOpen, Lightbulb, MessageCircle, X } from 'lucide-react';
import { getLessonContent } from '../data/lessonContent.js';

export default function TutorWidget({ lesson }) {
  const [open, setOpen] = useState(false);
  const content = lesson ? getLessonContent(lesson.topic, lesson.moduleId) : null;
  const tip = content?.analogy || 'Take one idea at a time. Read the explanation, try the example, and change one small thing to see what happens.';
  const reminder = content?.explain?.[0] || 'You do not need to memorise code. Focus on understanding what each instruction does.';

  return <div className={`tutor-widget ${open ? 'is-open' : ''}`}>
    {open && <section className="tutor-popover" aria-label="Ekendra Sir's learning tip">
      <div className="tutor-popover-head"><span><MessageCircle size={15}/> EKENDRA SIR · YOUR TUTOR</span><button onClick={() => setOpen(false)} aria-label="Close tutor tip"><X size={17}/></button></div>
      <div className="tutor-popover-person"><img src="/assets/mentor/ekendra-sir-avatar.png" alt="Ekendra Sir"/><div><b>Hi, I'm Ekendra Sir!</b><small>Let's figure this out together.</small></div></div>
      <div className="tutor-tip-block"><span><Lightbulb size={15}/> A simple way to think about it</span><p>{tip}</p></div>
      {lesson && <div className="tutor-tip-block tutor-current-tip"><span><BookOpen size={15}/> Remember this</span><p>{reminder}</p></div>}
      <button className="tutor-got-it" onClick={() => setOpen(false)}>Got it, Sir!</button>
    </section>}
    <button className="tutor-launcher" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-label={open ? 'Close Ekendra Sir tutor' : 'Ask Ekendra Sir for a hint'}>
      <img src="/assets/mentor/ekendra-sir-avatar.png" alt=""/><span className="tutor-launcher-label">Ask Ekendra Sir</span><i/>
    </button>
  </div>;
}
