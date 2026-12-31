import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Download,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  TrendingUp,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { adminApi, summarizeQuizAttempts } from '../api/index.js';

function escapeCsvCell(value) {
  const str = String(value ?? '');
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

function formatDate(iso) {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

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

function getInitials(name, email) {
  const source = (name || email || 'Y').trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return source.slice(0, 2).toUpperCase();
}

function computeUserQuizSummary(list) {
  const s = summarizeQuizAttempts(list);
  return { count: s.totalAttempts, topicAccuracy: s.topicAccuracy, bestFull: s.bestFull };
}

export default function AdminPage({ totalLessons }) {
  const { isAdmin, user: currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState('users'); // 'users' | 'quizzes'
  const [users, setUsers] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [quizTypeFilter, setQuizTypeFilter] = useState('all');
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [viewingQuizUser, setViewingQuizUser] = useState(null);

  const fetchAll = useCallback(async () => {
    if (!isAdmin) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');

    const {
      users: loadedUsers,
      attempts: loadedAttempts,
      usersError,
      attemptsError,
    } = await adminApi.fetchDashboardData();

    if (usersError) {
      console.error('Admin fetch users failed:', usersError);
      setError(usersError.message);
      setUsers([]);
    } else {
      setUsers(loadedUsers);
    }

    if (attemptsError) {
      console.error('Admin fetch quiz attempts failed:', attemptsError);
      if (!usersError) {
        setError('Loaded users, but could not load quiz attempts from Supabase.');
      }
      setAttempts([]);
    } else {
      setAttempts(loadedAttempts);
    }

    setLoading(false);
  }, [isAdmin]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  useEffect(() => {
    if (!pendingDelete && !viewingQuizUser) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (pendingDelete && !deletingId) setPendingDelete(null);
        if (viewingQuizUser) setViewingQuizUser(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pendingDelete, viewingQuizUser, deletingId]);

  const userMap = useMemo(() => {
    const map = new Map();
    for (const u of users) map.set(u.id, u);
    return map;
  }, [users]);

  const attemptsByUser = useMemo(() => {
    const map = new Map();
    for (const a of attempts) {
      if (!map.has(a.user_id)) map.set(a.user_id, []);
      map.get(a.user_id).push(a);
    }
    return map;
  }, [attempts]);

  const handleConfirmDelete = async () => {
    if (!pendingDelete || deletingId) return;

    const target = pendingDelete;
    setDeletingId(target.id);
    setError('');
    setNotice('');

    const { error: deleteError } = await adminApi.removeStudent(target.id);
    if (deleteError) {
      setError(deleteError.message);
    } else {
      setUsers((prev) => prev.filter((u) => u.id !== target.id));
      setAttempts((prev) => prev.filter((a) => a.user_id !== target.id));
      if (viewingQuizUser?.id === target.id) setViewingQuizUser(null);
      setNotice(`Removed ${target.full_name || target.email} from Young Crafts Academy.`);
      setPendingDelete(null);
    }

    setDeletingId(null);
  };

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      if (!q) return true;
      return `${u.full_name || ''} ${u.email || ''}`.toLowerCase().includes(q);
    });
  }, [users, search, roleFilter]);

  const filteredAttempts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return attempts.filter((a) => {
      if (quizTypeFilter !== 'all' && a.quiz_type !== quizTypeFilter) return false;
      if (!q) return true;
      const u = userMap.get(a.user_id);
      return `${u?.full_name || ''} ${u?.email || ''} ${a.topic || ''}`.toLowerCase().includes(q);
    });
  }, [attempts, search, quizTypeFilter, userMap]);

  const stats = useMemo(() => {
    const total = users.length;
    const students = users.filter((u) => u.role === 'student');
    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const activeRecently = users.filter((u) => {
      const ts = new Date(u.last_seen_at || u.created_at).getTime();
      return !Number.isNaN(ts) && ts >= weekAgo;
    }).length;
    const avgPercent =
      students.length && totalLessons
        ? Math.round(
            (students.reduce((sum, u) => sum + u.completed_lessons.length, 0) /
              (students.length * totalLessons)) *
              100
          )
        : 0;
    const totalCorrect = attempts.reduce((sum, a) => sum + (a.score || 0), 0);
    const totalQuestions = attempts.reduce((sum, a) => sum + (a.total_questions || 0), 0);
    const avgQuizScore = totalQuestions ? Math.round((totalCorrect / totalQuestions) * 100) : null;
    return {
      total,
      studentCount: students.length,
      activeRecently,
      avgPercent,
      quizCount: attempts.length,
      avgQuizScore,
    };
  }, [users, attempts, totalLessons]);

  const handleExportCsv = () => {
    let csv = '';
    let filename = '';

    if (activeTab === 'users') {
      const headers = [
        'Full Name',
        'Email',
        'Role',
        'Lessons Completed',
        'Progress %',
        'Quiz Attempts',
        'Topic Accuracy %',
        'Best 25-Q Quiz',
        'Joined',
        'Last Active',
      ];
      const rows = filteredUsers.map((u) => {
        const count = u.completed_lessons.length;
        const pct = totalLessons ? Math.round((count / totalLessons) * 100) : 0;
        const qSum = computeUserQuizSummary(attemptsByUser.get(u.id));
        return [
          u.full_name || '',
          u.email || '',
          u.role,
          count,
          `${pct}%`,
          qSum.count,
          qSum.topicAccuracy === null ? '—' : `${qSum.topicAccuracy}%`,
          qSum.bestFull ? `${qSum.bestFull.score}/${qSum.bestFull.total} (${qSum.bestFull.pct}%)` : '—',
          u.created_at || '',
          u.last_seen_at || '',
        ]
          .map(escapeCsvCell)
          .join(',');
      });
      csv = [headers.map(escapeCsvCell).join(','), ...rows].join('\r\n');
      filename = `yca-users-${new Date().toISOString().slice(0, 10)}.csv`;
    } else {
      const headers = ['Student Name', 'Email', 'Quiz Type', 'Topic', 'Score', 'Total', 'Percent', 'Date'];
      const rows = filteredAttempts.map((a) => {
        const u = userMap.get(a.user_id);
        const pct = a.total_questions ? Math.round((a.score / a.total_questions) * 100) : 0;
        return [
          u?.full_name || 'Unknown',
          u?.email || '',
          a.quiz_type === 'full' ? '25-Q Quiz' : 'Topic Exercise',
          a.topic || '',
          a.score,
          a.total_questions,
          `${pct}%`,
          a.created_at || '',
        ]
          .map(escapeCsvCell)
          .join(',');
      });
      csv = [headers.map(escapeCsvCell).join(','), ...rows].join('\r\n');
      filename = `yca-quiz-results-${new Date().toISOString().slice(0, 10)}.csv`;
    }

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  if (!isAdmin) {
    return (
      <div className="feature-page docs-feature-page">
        <div className="admin-denied-card">
          <ShieldCheck size={32} />
          <h1>Admin access only</h1>
          <p>
            This page is restricted to the site administrator. Student accounts cannot view other
            users&apos; information.
          </p>
        </div>
      </div>
    );
  }

  const viewingAttempts = viewingQuizUser ? attemptsByUser.get(viewingQuizUser.id) || [] : [];
  const exportDisabled = activeTab === 'users' ? !filteredUsers.length : !filteredAttempts.length;

  return (
    <div className="admin-page">
      <div className="admin-header">
        <div>
          <div className="eyebrow">
            <ShieldCheck size={13} /> ADMIN ONLY · PROTECTED BY SUPABASE RLS
          </div>
          <h1>Admin Dashboard</h1>
          <p>Manage registered students, track lesson progress, and review quiz scores.</p>
        </div>
        <div className="admin-header-actions">
          <button type="button" className="admin-ghost-btn" onClick={fetchAll} disabled={loading}>
            <RefreshCw size={15} className={loading ? 'spin' : ''} /> Refresh
          </button>
          <button
            type="button"
            className="primary-btn"
            onClick={handleExportCsv}
            disabled={exportDisabled}
          >
            <Download size={15} /> Export CSV
          </button>
        </div>
      </div>

      <div className="admin-stats-grid admin-stats-five">
        <div className="stat-card">
          <span className="stat-icon violet">
            <Users size={17} />
          </span>
          <strong>{stats.total}</strong>
          <b>Total accounts</b>
          <small>Stored in Supabase</small>
        </div>
        <div className="stat-card">
          <span className="stat-icon green">
            <BookOpen size={17} />
          </span>
          <strong>{stats.studentCount}</strong>
          <b>Students</b>
          <small>Active learner profiles</small>
        </div>
        <div className="stat-card">
          <span className="stat-icon violet">
            <ShieldCheck size={17} />
          </span>
          <strong>{stats.activeRecently}</strong>
          <b>Active (7 days)</b>
          <small>Signed in or studied</small>
        </div>
        <div className="stat-card">
          <span className="stat-icon green">
            <TrendingUp size={17} />
          </span>
          <strong>{stats.avgPercent}%</strong>
          <b>Avg. progress</b>
          <small>Across {totalLessons} topics</small>
        </div>
        <div className="stat-card">
          <span className="stat-icon violet">
            <ClipboardCheck size={17} />
          </span>
          <strong>{stats.quizCount}</strong>
          <b>Quiz attempts</b>
          <small>
            {stats.avgQuizScore === null ? 'No scores yet' : `${stats.avgQuizScore}% avg accuracy`}
          </small>
        </div>
      </div>

      <div className="admin-view-tabs" role="tablist" aria-label="Admin views">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'users'}
          className={activeTab === 'users' ? 'active' : ''}
          onClick={() => {
            setActiveTab('users');
            setSearch('');
          }}
        >
          <Users size={15} /> Users ({users.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'quizzes'}
          className={activeTab === 'quizzes' ? 'active' : ''}
          onClick={() => {
            setActiveTab('quizzes');
            setSearch('');
          }}
        >
          <Trophy size={15} /> Quiz History ({attempts.length})
        </button>
      </div>

      <div className="admin-table-card">
        <div className="admin-toolbar">
          <label className="admin-search">
            <Search size={15} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                activeTab === 'users'
                  ? 'Search by name or email...'
                  : 'Search by student, email, or topic...'
              }
            />
          </label>
          {activeTab === 'users' ? (
            <div className="admin-filter-group" role="group" aria-label="Filter by role">
              {['all', 'student', 'admin'].map((role) => (
                <button
                  key={role}
                  type="button"
                  className={roleFilter === role ? 'active' : ''}
                  onClick={() => setRoleFilter(role)}
                >
                  {role === 'all' ? 'All' : role === 'student' ? 'Students' : 'Admins'}
                </button>
              ))}
            </div>
          ) : (
            <div className="admin-filter-group" role="group" aria-label="Filter by quiz type">
              {[
                ['all', 'All'],
                ['full', '25-Q Quiz'],
                ['topic', 'Topic'],
              ].map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  className={quizTypeFilter === val ? 'active' : ''}
                  onClick={() => setQuizTypeFilter(val)}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>

        {error && (
          <div className="auth-alert error admin-inline-alert" role="alert">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {notice && (
          <div className="auth-alert success admin-inline-alert" role="status">
            <CheckCircle2 size={16} />
            <span>{notice}</span>
          </div>
        )}

        {loading ? (
          <div className="admin-empty-state">Loading data from Supabase...</div>
        ) : activeTab === 'users' ? (
          filteredUsers.length === 0 ? (
            <div className="admin-empty-state">
              {users.length === 0
                ? 'No users found yet.'
                : 'No users match your current search or filter.'}
            </div>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Progress</th>
                    <th>Quizzes</th>
                    <th>Last Active</th>
                    <th className="admin-actions-col">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((u) => {
                    const doneCount = u.completed_lessons.length;
                    const pct = totalLessons ? Math.round((doneCount / totalLessons) * 100) : 0;
                    const qSum = computeUserQuizSummary(attemptsByUser.get(u.id));
                    const isSelf = currentUser?.id === u.id;
                    const canRemove = u.role !== 'admin' && !isSelf;
                    return (
                      <tr key={u.id}>
                        <td>
                          <div className="admin-user-cell">
                            <span className={`admin-avatar ${u.role === 'admin' ? 'is-admin' : ''}`}>
                              {getInitials(u.full_name, u.email)}
                            </span>
                            <div>
                              <strong>{u.full_name || 'Unnamed user'}</strong>
                              <small className="admin-sub-date">Joined {formatDate(u.created_at)}</small>
                            </div>
                          </div>
                        </td>
                        <td className="admin-email-cell">{u.email}</td>
                        <td>
                          <span className={`role-badge ${u.role}`}>
                            {u.role === 'admin' ? 'Admin' : 'Student'}
                          </span>
                        </td>
                        <td>
                          <div className="admin-progress-cell">
                            <div className="mini-progress">
                              <i style={{ width: `${pct}%` }} />
                            </div>
                            <span>
                              {doneCount}/{totalLessons} ({pct}%)
                            </span>
                          </div>
                        </td>
                        <td>
                          {qSum.count > 0 ? (
                            <button
                              type="button"
                              className="admin-quiz-link"
                              onClick={() => setViewingQuizUser(u)}
                            >
                              <b>{qSum.count} attempt{qSum.count === 1 ? '' : 's'}</b>
                              <small>
                                {qSum.bestFull
                                  ? `Best 25-Q: ${qSum.bestFull.score}/${qSum.bestFull.total}`
                                  : `Topic: ${qSum.topicAccuracy}%`}
                              </small>
                            </button>
                          ) : (
                            <span className="admin-muted-dash">No quizzes</span>
                          )}
                        </td>
                        <td>{formatDateTime(u.last_seen_at)}</td>
                        <td className="admin-actions-col">
                          {canRemove ? (
                            <button
                              type="button"
                              className="admin-remove-btn"
                              onClick={() => {
                                setError('');
                                setNotice('');
                                setPendingDelete(u);
                              }}
                              disabled={deletingId === u.id}
                              aria-label={`Remove ${u.full_name || u.email}`}
                            >
                              <Trash2 size={14} />
                              <span>Remove</span>
                            </button>
                          ) : (
                            <span className="admin-protected-label">Protected</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )
        ) : filteredAttempts.length === 0 ? (
          <div className="admin-empty-state">
            {attempts.length === 0
              ? 'No quiz attempts recorded yet.'
              : 'No quiz attempts match your current search or filter.'}
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Type</th>
                  <th>Topic</th>
                  <th>Score</th>
                  <th>Result</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {filteredAttempts.map((a) => {
                  const u = userMap.get(a.user_id);
                  const pct = a.total_questions ? Math.round((a.score / a.total_questions) * 100) : 0;
                  const passed = pct >= 60;
                  return (
                    <tr key={a.id}>
                      <td>
                        <div className="admin-user-cell">
                          <span className={`admin-avatar ${u?.role === 'admin' ? 'is-admin' : ''}`}>
                            {getInitials(u?.full_name, u?.email)}
                          </span>
                          <div>
                            <strong>{u?.full_name || 'Unknown'}</strong>
                            <small className="admin-sub-date">{u?.email || ''}</small>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className={`quiz-type-badge ${a.quiz_type}`}>
                          {a.quiz_type === 'full' ? '25-Q Quiz' : 'Topic'}
                        </span>
                      </td>
                      <td>{a.topic || 'Python Quiz'}</td>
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

        <p className="admin-footnote">
          Removing a student permanently deletes their login account, saved progress, and quiz
          history from Supabase. Admin accounts are protected.
        </p>
      </div>

      {viewingQuizUser && (
        <div
          className="admin-modal-backdrop"
          role="presentation"
          onClick={() => setViewingQuizUser(null)}
        >
          <div
            className="admin-modal admin-quiz-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="student-quiz-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="admin-modal-close"
              onClick={() => setViewingQuizUser(null)}
              aria-label="Close dialog"
            >
              <X size={16} />
            </button>
            <div className="admin-quiz-modal-head">
              <span className="admin-avatar">
                {getInitials(viewingQuizUser.full_name, viewingQuizUser.email)}
              </span>
              <div>
                <h2 id="student-quiz-modal-title">{viewingQuizUser.full_name || 'Student'}</h2>
                <small>{viewingQuizUser.email}</small>
              </div>
            </div>
            <div className="admin-quiz-modal-body">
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
                  {viewingAttempts.map((a) => {
                    const pct = a.total_questions
                      ? Math.round((a.score / a.total_questions) * 100)
                      : 0;
                    return (
                      <tr key={a.id}>
                        <td>
                          <span className={`quiz-type-badge ${a.quiz_type}`}>
                            {a.quiz_type === 'full' ? '25-Q Quiz' : 'Topic'}
                          </span>
                        </td>
                        <td>{a.topic || 'Python Quiz'}</td>
                        <td>
                          {a.score} / {a.total_questions}
                        </td>
                        <td>
                          <span className={`score-pill ${pct >= 60 ? 'pass' : 'retry'}`}>
                            {pct}%
                          </span>
                        </td>
                        <td>{formatDateTime(a.created_at)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="admin-modal-actions">
              <button
                type="button"
                className="primary-btn"
                onClick={() => setViewingQuizUser(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {pendingDelete && (
        <div
          className="admin-modal-backdrop"
          role="presentation"
          onClick={() => {
            if (!deletingId) setPendingDelete(null);
          }}
        >
          <div
            className="admin-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="remove-student-title"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="admin-modal-close"
              onClick={() => setPendingDelete(null)}
              disabled={Boolean(deletingId)}
              aria-label="Close dialog"
            >
              <X size={16} />
            </button>
            <div className="admin-modal-icon">
              <Trash2 size={22} />
            </div>
            <h2 id="remove-student-title">Remove student?</h2>
            <p>
              You are about to permanently remove{' '}
              <strong>{pendingDelete.full_name || pendingDelete.email}</strong> (
              <span>{pendingDelete.email}</span>). Their login access, saved progress, and quiz
              history will be deleted immediately.
            </p>
            <div className="admin-modal-actions">
              <button
                type="button"
                className="admin-ghost-btn"
                onClick={() => setPendingDelete(null)}
                disabled={Boolean(deletingId)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="admin-danger-btn"
                onClick={handleConfirmDelete}
                disabled={Boolean(deletingId)}
              >
                <Trash2 size={14} />
                {deletingId ? 'Removing...' : 'Remove student'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
