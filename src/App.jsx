import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Award, Code2, Trophy } from 'lucide-react';
import { curriculum } from './data/curriculum.js';
import { allLessons, getLessonById } from './utils/course.js';
import { useAuth } from './context/AuthContext.jsx';
import Sidebar from './components/Sidebar.jsx';
import Header from './components/Header.jsx';
import Dashboard from './components/Dashboard.jsx';
import LessonPage from './pages/LessonPage.jsx';
import SearchPage from './pages/SearchPage.jsx';
import AuthPage from './pages/AuthPage.jsx';
import AdminPage from './pages/AdminPage.jsx';
import QuizHistory from './components/QuizHistory.jsx';
import TutorWidget from './components/TutorWidget.jsx';

export default function App() {
  const {
    session,
    profile,
    displayName,
    isAdmin,
    loading,
    syncError,
    signOut,
    saveCompletedLessons,
  } = useAuth();

  const [view, setView] = useState('home');
  const [activeId, setActiveId] = useState(allLessons[0].id);
  const [query, setQuery] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [dark, setDark] = useState(false);
  const [quizSummary, setQuizSummary] = useState({ totalAttempts: 0, bestFull: null });

  const completed = useMemo(() => profile?.completed_lessons || [], [profile]);

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  }, [dark]);

  useEffect(() => {
    if (view === 'admin' && !isAdmin) {
      setView('home');
    }
  }, [view, isAdmin]);

  const activeLesson = getLessonById(activeId);
  const activeModule = activeLesson.moduleId;
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return allLessons.filter((lesson) =>
      `${lesson.topic} ${lesson.lessonTitle} ${lesson.moduleTitle}`.toLowerCase().includes(q)
    );
  }, [searchQuery]);
  const lessonIndex = allLessons.findIndex((lesson) => lesson.id === activeId);

  const openLesson = (id) => {
    setActiveId(id);
    setView('lesson');
    setQuery('');
    setSearchQuery('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const openModule = (moduleId) => {
    const first = allLessons.find((lesson) => lesson.moduleId === moduleId);
    if (first) openLesson(first.id);
  };
  const onSearch = (value) => {
    setSearchQuery(value);
    if (value.trim()) setView('search');
    else if (view === 'search') setView('home');
  };
  const toggleComplete = () => {
    const next = completed.includes(activeId)
      ? completed.filter((id) => id !== activeId)
      : [...completed, activeId];
    saveCompletedLessons(next);
  };
  const handleSignOut = async () => {
    setView('home');
    setQuery('');
    setSearchQuery('');
    await signOut();
  };
  const moveLesson = (step) => {
    const next = allLessons[lessonIndex + step];
    if (next) openLesson(next.id);
  };

  if (loading) {
    return (
      <div className="auth-loading-shell">
        <div className="auth-loading-card">
          <img src="/assets/brand/yca-logo.png" alt="Young Crafts Academy" />
          <div className="auth-spinner" aria-hidden="true" />
          <p>Loading your Python workspace...</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return <AuthPage dark={dark} setDark={setDark} />;
  }

  const headerTitle =
    view === 'home'
      ? 'Documentation home'
      : view === 'lesson'
        ? activeLesson.topic
        : view === 'search'
          ? 'Search results'
          : view === 'practice'
            ? 'Practice playground'
            : view === 'admin'
              ? 'Registered users (Admin)'
              : 'Achievements';

  return (
    <div className="app-shell docs-app-shell">
      <Sidebar
        modules={curriculum}
        activeModule={activeModule}
        activeId={activeId}
        onLesson={openLesson}
        activeView={view}
        onView={setView}
        completedCount={completed.length}
        totalCount={allLessons.length}
        isAdmin={isAdmin}
      />
      <main className="main-area docs-main-area">
        <Header
          title={headerTitle}
          query={query}
          setQuery={setQuery}
          dark={dark}
          setDark={setDark}
          onSearch={onSearch}
          displayName={displayName}
          isAdmin={isAdmin}
          onSignOut={handleSignOut}
        />
        <div className="page-content docs-page-content">
          {syncError && (
            <div className="auth-alert error sync-error-banner" role="alert">
              <AlertCircle size={16} />
              <span>{syncError}</span>
            </div>
          )}
          {view === 'home' && (
            <Dashboard
              modules={curriculum}
              lessons={allLessons}
              completed={completed}
              onOpenLesson={openLesson}
              onOpenModule={openModule}
            />
          )}
          {view === 'lesson' && (
            <LessonPage
              lesson={activeLesson}
              index={lessonIndex}
              total={allLessons.length}
              isComplete={completed.includes(activeId)}
              onComplete={toggleComplete}
              onPrevious={() => moveLesson(-1)}
              onNext={() => moveLesson(1)}
              onBack={() => setView('home')}
            />
          )}
          {view === 'search' && (
            <SearchPage query={searchQuery} results={searchResults} onOpen={openLesson} />
          )}
          {view === 'practice' && (
            <div className="feature-page docs-feature-page">
              <div className="eyebrow">YOUR CODING WORKSPACE</div>
              <h1>Practice playground</h1>
              <p>
                Choose a Python documentation page, open its example, and experiment with the code.
                Every example includes an editor and output area.
              </p>
              <div className="feature-panel">
                <Code2 size={28} />
                <b>Ready to experiment?</b>
                <span>
                  Start with a simple print() example, then explore variables, conditions, and
                  loops.
                </span>
                <button
                  className="primary-btn"
                  onClick={() =>
                    openLesson(
                      allLessons.find((lesson) => lesson.topic === 'Displaying output using print()')
                        ?.id || allLessons[0].id
                    )
                  }
                >
                  Open a code example
                </button>
              </div>
            </div>
          )}
          {view === 'achievements' && (
            <div className="feature-page docs-feature-page">
              <div className="eyebrow">YOUR EXPLORATION</div>
              <h1>Achievements</h1>
              <p>Keep track of the documentation pages you have read. Every new idea is progress.</p>
              <div className="achievement-grid">
                <div className={`achievement-card ${completed.length >= 1 ? 'earned' : ''}`}>
                  <Award size={26} />
                  <b>First page read</b>
                  <span>Mark your first documentation page as read.</span>
                  <small>{completed.length >= 1 ? 'Unlocked' : 'Not yet unlocked'}</small>
                </div>
                <div className={`achievement-card ${completed.length >= 10 ? 'earned' : ''}`}>
                  <Trophy size={26} />
                  <b>Curious explorer</b>
                  <span>Read 10 documentation pages.</span>
                  <small>
                    {completed.length >= 10 ? 'Unlocked' : `${completed.length}/10 read`}
                  </small>
                </div>
                <div
                  className={`achievement-card ${completed.length === allLessons.length ? 'earned' : ''}`}
                >
                  <Award size={26} />
                  <b>YCA Python explorer</b>
                  <span>Explore every documentation page.</span>
                  <small>
                    {completed.length === allLessons.length
                      ? 'Unlocked'
                      : `${completed.length}/${allLessons.length} read`}
                  </small>
                </div>
                <div
                  className={`achievement-card ${quizSummary.bestFull?.pct >= 80 ? 'earned' : ''}`}
                >
                  <Trophy size={26} />
                  <b>Quiz champion</b>
                  <span>Score 80% or higher on the 25-question Python quiz.</span>
                  <small>
                    {quizSummary.bestFull?.pct >= 80
                      ? `Unlocked (${quizSummary.bestFull.pct}%)`
                      : quizSummary.bestFull
                        ? `Best so far: ${quizSummary.bestFull.pct}%`
                        : 'Not yet attempted'}
                  </small>
                </div>
              </div>
              <QuizHistory onStatsChange={setQuizSummary} />
            </div>
          )}
          {view === 'admin' && isAdmin && <AdminPage totalLessons={allLessons.length} />}
        </div>
        <footer className="site-footer docs-site-footer">
          <span>© 2026 Young Crafts Academy · Learn with Ekendra Sir</span>
          <span>Python documentation for curious minds aged 13–14</span>
        </footer>
      </main>
      <TutorWidget lesson={view === 'lesson' ? activeLesson : null} />
    </div>
  );
}
