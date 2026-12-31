import React from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Check, CheckCircle2, Lightbulb, ListChecks, Target } from 'lucide-react';
import { getLessonContent } from '../data/lessonContent.js';
import { detailedContent } from '../data/detailedContent.js';
import Quiz from '../components/Quiz.jsx';
import Example from '../components/Example.jsx';
import CodePlayground from '../components/CodePlayground.jsx';
import InstallationGuide from '../components/InstallationGuide.jsx';

const moduleLogo = {
  python: '/assets/icons/python.png',
  turtle: '/assets/icons/turtle.svg',
  tkinter: '/assets/icons/tkinter.svg',
  ai: '/assets/icons/ai.png',
};

export default function LessonPage({ lesson, index, total, isComplete, onComplete, onPrevious, onNext, onBack }) {
  const content = getLessonContent(lesson.topic, lesson.moduleId);
  const logo = moduleLogo[lesson.moduleId] || moduleLogo.python;
  const exampleDescription = lesson.moduleId === 'turtle'
    ? 'This example uses Python Turtle to turn instructions into a drawing. Run it with desktop Python.'
    : lesson.moduleId === 'tkinter'
      ? 'This example creates a small desktop interface. Copy it into your Python editor to run it.'
      : lesson.moduleId === 'ai'
        ? 'This beginner-friendly example demonstrates one small idea used in smart programs.'
        : 'Read the example, run it, and then change something to see how the result changes.';

  return <div className="docs-page-layout">
    <article className="docs-article">
      <div className="docs-breadcrumb"><button onClick={onBack}><BookOpen size={14} /> Python Docs</button><span>/</span><span>{lesson.moduleTitle}</span><span>/</span><span className="docs-breadcrumb-current">{lesson.lessonTitle}</span></div>

      <div className="w-pager"><button className="primary-btn" onClick={onPrevious} disabled={index === 0}>« Previous</button><button className="primary-btn" onClick={onNext} disabled={index === total - 1}>Next »</button></div>

      <header className="docs-article-header">
        <div className="docs-article-category"><span className={`docs-category-icon ${lesson.moduleId}`}><img src={logo} alt="" /></span><span>{lesson.moduleTitle.toUpperCase()} <i /> DOCUMENTATION</span></div>
        <h1>{lesson.topic}</h1>
        <p>Understand the idea, explore a clear example, and practise it yourself. This guide is written for curious learners aged 13–14.</p>
        <div className="docs-article-meta"><span><BookOpen size={14} /> Beginner friendly</span><span><Target size={14} /> Learn by doing</span><span className="docs-page-read-time">Interactive guide</span></div>
      </header>

      <section className="docs-content-section" id="concept">
        <div className="docs-section-eyebrow">THE IDEA</div>
        <h2>{lesson.topic.toLowerCase()}?</h2>
        <p className="docs-definition">{content.definition}</p>
        <div className="docs-everyday-example"><span><Lightbulb size={18} /></span><div><b>Think of it this way</b><p>{content.analogy}</p></div></div>
      </section>

      {detailedContent[lesson.topic]?.map(([title, text, code], i) => <section className="docs-content-section" id={`sub-${i}`} key={title}>
        <h2>{title}</h2>
        <p className="docs-definition">{text}</p>
        {code && <Example key={`${lesson.id}-${i}`} code={code} />}
      </section>)}

      {content.type === 'installation' ? <section className="docs-content-section" id="example">
        <div className="docs-section-eyebrow">FOLLOW THE WALKTHROUGH</div>
        <h2>Install Python on Windows</h2>
        <p className="docs-section-intro">Follow the screenshots in order. The red boxes show the places to click or check.</p>
        <InstallationGuide guide={content.guide} />
      </section> : <section className="docs-content-section" id="example">
        <div className="docs-section-eyebrow">WORKING EXAMPLE</div>
        <h2>Example: {lesson.topic}</h2>
        <p className="docs-section-intro">{exampleDescription}</p>
        <CodePlayground key={lesson.id} lessonId={lesson.id} topic={lesson.topic} initialCode={content.code} expectedOutput={content.output} executionMode={content.type === 'desktop-python' ? 'desktop' : 'browser'} />
      </section>}

      <section className="docs-content-section" id="walkthrough">
        <div className="docs-section-eyebrow">STEP-BY-STEP EXPLANATION</div>
        <h2>How does it work?</h2>
        <p className="docs-section-intro">Follow these notes to understand what is happening. You can return to the code whenever you need a reminder.</p>
        <div className="docs-walkthrough-list">{content.explain.map((item, i) => <div className="docs-walkthrough-item" key={i}><span>{String(i + 1).padStart(2, '0')}</span><p>{item}</p></div>)}</div>
      </section>

      <section className="docs-practice-card" id="challenge">
        <div className="docs-practice-icon"><ListChecks size={20} /></div>
        <div><div className="docs-section-eyebrow">YOUR TURN</div><h2>{content.type === 'installation' ? 'Check your Python setup' : 'Try it yourself'}</h2>
          <p>{content.type === 'installation'
            ? 'Check your Python version in Command Prompt. When it works, open your editor and create a file ending in .py.'
            : lesson.moduleId === 'turtle'
              ? 'Change the drawing colour, movement distance, or turning angle. Run the code again and compare your artwork.'
              : lesson.moduleId === 'tkinter'
                ? 'Change the window title, label text, or button message. Run it on your computer and test the new interface.'
                : 'Change one value or instruction in the example. Run the program again and explain what changed.'}</p>
        </div>
      </section>

      <Quiz key={lesson.id} topic={lesson.topic} />

      <div className="docs-complete-row"><div><b>{isComplete ? 'Page marked as read' : 'Finished with this topic?'}</b><p>{isComplete ? 'Great work. You can revisit this reference page any time.' : 'Mark this page as read when you understand the main idea.'}</p></div><button className={isComplete ? 'completed-btn' : 'primary-btn'} onClick={onComplete}>{isComplete ? <><Check size={16} /> Read</> : <>Mark as read <CheckCircle2 size={16} /></>}</button></div>

      <nav className="docs-page-pager" aria-label="Documentation page navigation"><button onClick={onPrevious} disabled={index === 0}><ArrowLeft size={16} /><span><small>PREVIOUS PAGE</small><b>Go back</b></span></button><button className="docs-next-page" onClick={onNext} disabled={index === total - 1}><span><small>NEXT PAGE</small><b>Keep exploring</b></span><ArrowRight size={16} /></button></nav>
    </article>

    <aside className="docs-right-rail">
      <div className="docs-toc-card"><div className="docs-rail-heading">ON THIS PAGE</div><a href="#concept">The idea</a>{detailedContent[lesson.topic]?.map(([title], i) => <a href={`#sub-${i}`} key={title}>{title}</a>)}<a href="#example">Working example</a><a href="#walkthrough">How it works</a><a href="#challenge">Try it yourself</a><a href="#quiz">Exercise</a></div>
      <div className="docs-mentor-card"><div className="docs-mentor-card-head"><span className="mentor-live-dot" /> EKENDRA SIR · TUTOR</div><img src="/assets/mentor/ekendra-sir-avatar.png" alt="3D avatar of Ekendra Sir" /><b>Need a little hint?</b><p>{content.explain?.[0] || 'Take this one step at a time. Understanding is more important than memorising.'}</p><div className="docs-mentor-signature">— Ekendra Sir</div></div>
      <div className="docs-rail-note"><Lightbulb size={17} /><p>Good coders experiment. Change one thing, run the example, and notice what happens.</p></div>
    </aside>
  </div>;
}
