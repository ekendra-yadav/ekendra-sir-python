import React, { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, Code2, Lightbulb, Megaphone, Pin, Search, Sparkles } from 'lucide-react';
import { announcementsApi } from '../api/index.js';

const icons = { python: '/assets/icons/python.png', turtle: '/assets/icons/turtle.svg', tkinter: '/assets/icons/tkinter.svg', ai: '/assets/icons/ai.png' };
const quickTopics = [
  { label: 'Print output', match: 'Displaying output using print()', note: 'Show messages on the screen' },
  { label: 'Variables', match: 'Creating and naming variables', note: 'Store names, scores, and more' },
  { label: 'If / else', match: 'if, elif, and else', note: 'Make your program decide' },
  { label: 'For loops', match: 'for loops and range()', note: 'Repeat instructions neatly' },
];

export default function Dashboard({ modules, lessons, completed, onOpenLesson, onOpenModule }) {
  const [announcements, setAnnouncements] = useState([]);
  const totalTopics = lessons.length;
  const findTopic = (topic) => lessons.find((lesson) => lesson.topic === topic);
  const firstPython = lessons.find((lesson) => lesson.moduleId === 'python');
  const next = lessons.find((lesson) => !completed.includes(lesson.id)) || firstPython || lessons[0];

  useEffect(() => {
    let active = true;
    announcementsApi.list().then(({ data, error }) => {
      if (!active || error) return;
      setAnnouncements(data.slice(0, 3));
    });
    return () => { active = false; };
  }, []);

  return <div className="docs-home">
    <section className="docs-hero">
      <div className="docs-hero-copy">
        <div className="eyebrow"><Sparkles size={14}/> YOUNG CRAFTS ACADEMY · PYTHON DOCS</div>
        <h1>Python, explained<br/><em>one idea at a time.</em></h1>
        <p>Friendly, practical documentation for curious 13–14-year-old creators. Understand each idea, explore a real example, and then experiment with the code yourself.</p>
        <div className="docs-hero-actions">
          <button className="primary-btn" onClick={() => onOpenModule('python')}>Explore Python basics <ArrowRight size={16}/></button>
          <button className="docs-secondary-btn" onClick={() => onOpenLesson(next.id)}>Continue reading</button>
        </div>
        <div className="docs-hero-note"><BookOpen size={15}/> 141 topic guides <span/> Interactive examples <span/> Beginner friendly</div>
      </div>
      <div className="docs-hero-mentor" aria-label="Ekendra Sir, your coding tutor">
        <div className="mentor-orbit mentor-orbit-one"/><div className="mentor-orbit mentor-orbit-two"/>
        <div className="mentor-speech"><b>Hi, I'm Ekendra Sir! </b><span>Let's learn by trying things, not memorising.</span></div>
        <img src="/assets/mentor/ekendra-sir-avatar.png" alt="3D avatar of Ekendra Sir, your coding tutor"/>
        <div className="mentor-nameplate"><span className="mentor-live-dot"/> Your Python tutor <b>Ekendra</b></div>
      </div>
    </section>

    {announcements.length > 0 && (
      <section className="docs-announcements-section" aria-label="Class announcements">
        <div className="docs-announcements-head">
          <span><Megaphone size={14}/> CLASS NOTICES FROM EKENDRA SIR</span>
        </div>
        <div className="docs-announcements-grid">
          {announcements.map((item) => (
            <article className={`docs-announcement-card ${item.pinned ? 'is-pinned' : ''}`} key={item.id}>
              <div className="docs-announcement-title">
                <b>{item.title}</b>
                {item.pinned && <span className="pin-pill"><Pin size={10}/> Pinned</span>}
              </div>
              <p>{item.body}</p>
            </article>
          ))}
        </div>
      </section>
    )}

    <section className="docs-quick-section">
      <div className="docs-section-heading"><div><span className="eyebrow">QUICK REFERENCE</span><h2>Jump into a topic</h2><p>Choose a useful Python idea and open its documentation page.</p></div><span className="docs-index-pill"><Search size={13}/> Search all topics above</span></div>
      <div className="quick-topic-grid">{quickTopics.map((item) => { const found = findTopic(item.match); return <button key={item.label} className="quick-topic-card" onClick={() => found && onOpenLesson(found.id)}><span className="quick-topic-code">{item.label}</span><b>{item.note}</b><ArrowRight size={15}/></button>; })}</div>
    </section>

    <section className="docs-section-block">
      <div className="docs-section-heading"><div><span className="eyebrow">DOCUMENTATION LIBRARY</span><h2>Explore by subject</h2><p>Each collection contains short reference pages, examples, and practical activities.</p></div><span className="docs-count-pill">{modules.length} collections · {totalTopics} pages</span></div>
      <div className="docs-collection-grid">{modules.map((module, index) => { const count = lessons.filter((lesson) => lesson.moduleId === module.id).length; return <button className={`docs-collection-card docs-${module.id}`} key={module.id} onClick={() => onOpenModule(module.id)}><div className="docs-collection-top"><span className="docs-collection-icon"><img src={icons[module.id]} alt=""/></span><span className="docs-collection-number">0{index + 1}</span></div><h3>{module.title}</h3><p>{module.subtitle}</p><div className="docs-collection-bottom"><span>{count} reference pages</span><span className="docs-collection-link">Browse docs <ArrowRight size={15}/></span></div></button>; })}</div>
    </section>

    <section className="docs-how-section">
      <div className="docs-how-title"><span className="eyebrow">A SIMPLE WAY TO LEARN</span><h2>Read it. Try it. Make it yours.</h2><p>Use each documentation page like a mini coding workshop.</p></div>
      <div className="docs-how-grid"><article><span><BookOpen size={18}/></span><b>1. Understand the idea</b><p>Start with the plain-language explanation and a familiar example.</p></article><article><span><Code2 size={18}/></span><b>2. Run the code</b><p>Read the example, press Run, and see what Python does.</p></article><article><span><Lightbulb size={18}/></span><b>3. Experiment</b><p>Change a value or line and notice how the result changes.</p></article></div>
    </section>

    <section className="docs-mentor-footer"><div className="docs-mentor-footer-avatar"><img src="/assets/mentor/ekendra-sir-avatar.png" alt="Ekendra Sir"/></div><div><span className="eyebrow">YOUR TUTOR</span><h3>Learn with Ekendra Sir</h3><p>Getting stuck is part of coding. Explore the examples, try a small change, and use the guide for a helpful hint whenever you need one.</p></div><button onClick={() => onOpenLesson(next.id)}>Start exploring <ArrowRight size={15}/></button></section>
  </div>;
}
