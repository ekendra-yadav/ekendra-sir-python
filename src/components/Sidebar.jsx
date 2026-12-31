import React, { useEffect, useState } from 'react';
import { BookOpen, ChevronDown, Code2, FileText, Home, ShieldCheck, Trophy, Circle } from 'lucide-react';

const logos = {
  python: '/assets/icons/python.png',
  turtle: '/assets/icons/turtle.svg',
  tkinter: '/assets/icons/tkinter.svg',
  ai: '/assets/icons/ai.png',
};

export default function Sidebar({ modules, activeModule, activeId, onLesson, activeView, onView, completedCount, totalCount, isAdmin = false }) {
  const [expandedModule, setExpandedModule] = useState('python');
  const progress = totalCount ? Math.round((completedCount / totalCount) * 100) : 0;

  useEffect(() => {
    if (activeView === 'lesson' && activeModule) setExpandedModule(activeModule);
  }, [activeModule, activeView]);

  const toggleModule = (moduleId) => setExpandedModule((current) => current === moduleId ? null : moduleId);

  return <aside className="sidebar docs-sidebar">
    <button className="brand docs-brand" onClick={() => onView('home')} aria-label="Open Young Crafts Academy documentation home">
      <img className="brand-logo" src="/assets/brand/yca-logo.png" alt="Young Crafts Academy logo" />
    </button>

    <div className="docs-mini-brand">
      <span className="docs-mini-icon"><FileText size={18}/></span>
      <span><b>Python Documentation</b><small>Friendly guides for ages 12–13</small></span>
    </div>

    <div className="side-kicker nav-kicker">START HERE</div>
    <button className={`nav-link ${activeView === 'home' ? 'selected' : ''}`} onClick={() => onView('home')}><Home size={17}/> Documentation home</button>
    <button className={`nav-link ${activeView === 'practice' ? 'selected' : ''}`} onClick={() => onView('practice')}><Code2 size={17}/> Practice playground <span className="nav-new">TRY</span></button>
    <button className={`nav-link ${activeView === 'achievements' ? 'selected' : ''}`} onClick={() => onView('achievements')}><Trophy size={17}/> My achievements</button>
    {isAdmin && (
      <button className={`nav-link admin-nav-link ${activeView === 'admin' ? 'selected' : ''}`} onClick={() => onView('admin')}>
        <ShieldCheck size={17}/> Users (Admin)
        <span className="nav-admin-badge">ONLY YOU</span>
      </button>
    )}

    <div className="side-kicker nav-kicker docs-library-kicker">BROWSE DOCUMENTATION</div>
    <nav className="module-list docs-module-list" aria-label="Documentation topics">
      {modules.map((module) => {
        const expanded = expandedModule === module.id;
        return <section className={`module-group ${expanded ? 'expanded' : ''}`} key={module.id}>
          <button className={`module-link ${activeModule === module.id && activeView === 'lesson' ? 'selected' : ''}`} onClick={() => toggleModule(module.id)} aria-expanded={expanded}>
            <span className={`module-icon ${module.id}`}><img src={logos[module.id]} alt="" /></span>
            <span>{module.title}</span><ChevronDown className="module-chevron" size={15}/>
          </button>
          {expanded && <div className="module-tree">
            {module.lessons.map(([topicTitle, subtopics], lessonIndex) => <div className="topic-group" key={`${module.id}-${lessonIndex}`}>
              <div className="topic-heading"><BookOpen size={12}/><span>{topicTitle}</span></div>
              <div className="subtopic-list">
                {subtopics.map((subtopic, topicIndex) => {
                  const lessonId = `${module.id}-${lessonIndex}-${topicIndex}`;
                  const isActive = activeId === lessonId && activeView === 'lesson';
                  return <button key={lessonId} className={`subtopic-link ${isActive ? 'active' : ''}`} onClick={() => onLesson(lessonId)} title={subtopic} aria-current={isActive ? 'page' : undefined}>
                    <Circle size={6}/><span>{subtopic}</span>
                  </button>;
                })}
              </div>
            </div>)}
          </div>}
        </section>;
      })}
    </nav>

    <div className="sidebar-bottom docs-sidebar-bottom">
      <div className="mini-progress-head"><span>PAGES EXPLORED</span><b>{progress}%</b></div>
      <div className="mini-progress"><i style={{width: `${progress}%`}}/></div>
      <div className="mentor-row docs-mentor-row"><img src="/assets/mentor/ekendra-sir-avatar.png" alt=""/><span><b>Ekendra Sir</b><small>Your coding tutor</small></span><span className="mentor-online-dot"/></div>
    </div>
  </aside>;
}
