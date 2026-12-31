import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  Download,
  History,
  Megaphone,
  MessageSquare,
  Pin,
  RefreshCw,
  RotateCcw,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  TrendingUp,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import {
  adminApi,
  announcementsApi,
  questionsApi,
  summarizeQuizAttempts,
} from '../api/index.js';

function escapeCsvCell(value) {
  const str = String(value ?? '');
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

function formatDate(iso) {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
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

function formatAuditAction(action) {
  const labels = {
    'user.delete': 'Removed student',
    'user.reset_progress': 'Reset progress',
    'announcement.create': 'Posted notice',
    'announcement.update': 'Updated notice',
    'announcement.delete': 'Deleted notice',
    'question.answer': 'Answered Q&A',
    'question.delete': 'Deleted Q&A',
  };
  return labels[action] || action;
}

export default function AdminPage({ totalLessons }) {
  const { isAdmin, user: currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState('users'); // users | quizzes | questions | announcements | audit
  const [users, setUsers] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [snippetCounts, setSnippetCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [quizTypeFilter, setQuizTypeFilter] = useState('all');
  const [questionFilter, setQuestionFilter] = useState('all');
  const [pendingDelete, setPendingDelete] = useState(null);
  const [pendingReset, setPendingReset] = useState(null);
  const [busyUserId, setBusyUserId] = useState(null);
  const [viewingQuizUser, setViewingQuizUser] = useState(null);

  // Announcement form state
  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');
  const [annPinned, setAnnPinned] = useState(false);
  const [postingAnn, setPostingAnn] = useState(false);

  // Question reply state
  const [replyDrafts, setReplyDrafts] = useState({});
  const [replyingId, setReplyingId] = useState(null);

  const fetchAll = useCallback(async () => {
    if (!isAdmin) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');

    const result = await adminApi.fetchDashboardData();

    if (result.usersError) {
      console.error('Admin fetch failed:', result.usersError);
      setError(result.usersError.message);
    }
    setUsers(result.users || []);
    setAttempts(result.attempts || []);
    setQuestions(result.questions || []);
    setAnnouncements(result.announcements || []);
    setAuditLogs(result.auditLogs || []);
    setSnippetCounts(result.snippetCounts || {});
    setLoading(false);
  }, [isAdmin]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  useEffect(() => {
    if (!pendingDelete && !pendingReset && !viewingQuizUser) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (pendingDelete && !busyUserId) setPendingDelete(null);
        if (pendingReset && !busyUserId) setPendingReset(null);
        if (viewingQuizUser) setViewingQuizUser(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pendingDelete, pendingReset, viewingQuizUser, busyUserId]);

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
    if (!pendingDelete || busyUserId) return;
    const target = pendingDelete;
    setBusyUserId(target.id);
    setError('');
    setNotice('');

    const { error: deleteError } = await adminApi.removeStudent(target.id);
    if (deleteError) {
      setError(deleteError.message);
    } else {
      setNotice(`Removed ${target.full_name || target.email} from Young Crafts Academy.`);
      setPendingDelete(null);
      await fetchAll();
    }
    setBusyUserId(null);
  };

  const handleConfirmReset = async () => {
    if (!pendingReset || busyUserId) return;
    const target = pendingReset;
    setBusyUserId(target.id);
    setError('');
    setNotice('');

    const { error: resetError } = await adminApi.resetStudentProgress(target.id);
    if (resetError) {
      setError(resetError.message);
    } else {
      setNotice(`Reset completed lessons for ${target.full_name || target.email}.`);
      setPendingReset(null);
      await fetchAll();
    }
    setBusyUserId(null);
  };

  const handleCreateAnnouncement = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setPostingAnn(true);
    const { error: createError } = await announcementsApi.create({
      title: annTitle,
      body: annBody,
      pinned: annPinned,
    });
    if (createError) {
      setError(createError.message);
    } else {
      setAnnTitle('');
      setAnnBody('');
      setAnnPinned(false);
      setNotice('Announcement posted to all students.');
      await fetchAll();
    }
    setPostingAnn(false);
  };

  const handleTogglePin = async (item) => {
    setError('');
    const { error: updError } = await announcementsApi.update(item.id, { pinned: !item.pinned });
    if (updError) setError(updError.message);
    else await fetchAll();
  };

  const handleDeleteAnnouncement = async (id) => {
    setError('');
    setNotice('');
    const { error: delError } = await announcementsApi.remove(id);
    if (delError) setError(delError.message);
    else {
      setNotice('Announcement deleted.');
      await fetchAll();
    }
  };

  const handleReplyQuestion = async (q) => {
    const answerText = (replyDrafts[q.id] || '').trim();
    if (answerText.length < 2) {
      setError('Please write a reply before sending.');
      return;
    }
    setReplyingId(q.id);
    setError('');
    setNotice('');
    const { error: ansError } = await questionsApi.answer(q.id, answerText);
    if (ansError) {
      setError(ansError.message);
    } else {
      setReplyDrafts((prev) => ({ ...prev, [q.id]: '' }));
      setNotice('Reply sent to student.');
      await fetchAll();
    }
    setReplyingId(null);
  };

  const handleDeleteQuestion = async (id) => {
    setError('');
    const { error: delError } = await questionsApi.remove(id);
    if (delError) setError(delError.message);
    else await fetchAll();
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

  const filteredQuestions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return questions.filter((item) => {
      if (questionFilter !== 'all' && item.status !== questionFilter) return false;
      if (!q) return true;
      const u = userMap.get(item.user_id);
      return `${u?.full_name || ''} ${u?.email || ''} ${item.topic || ''} ${item.question || ''}`
        .toLowerCase()
        .includes(q);
    });
  }, [questions, search, questionFilter, userMap]);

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
    const openQuestions = questions.filter((q) => q.status === 'open').length;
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
      openQuestions,
    };
  }, [users, attempts, questions, totalLessons]);

  const handleExportCsv = () => {
    let csv = '';
    let filename = '';

    if (activeTab === 'quizzes') {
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
    } else {
      const headers = [
        'Full Name',
        'Email',
        'Role',
        'Lessons Completed',
        'Progress %',
        'Saved Snippets',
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
          snippetCounts[u.id] || 0,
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
  const showExport = activeTab === 'users' || activeTab === 'quizzes';
  const exportDisabled = activeTab === 'users' ? !filteredUsers.length : !filteredAttempts.length;

  return (
    <div className="admin-page">
      <div className="admin-header">
        <div>
          <div className="eyebrow">
            <ShieldCheck size={13} /> ADMIN ONLY · YCA-API & SUPABASE RLS
          </div>
          <h1>Admin Dashboard</h1>
          <p>Manage students, quiz scores, Q&amp;A replies, class notices, and audit logs.</p>
        </div>
        <div className="admin-header-actions">
          <button type="button" className="admin-ghost-btn" onClick={fetchAll} disabled={loading}>
            <RefreshCw size={15} className={loading ? 'spin' : ''} /> Refresh
          </button>
          {showExport && (
            <button
              type="button"
              className="primary-btn"
              onClick={handleExportCsv}
              disabled={exportDisabled}
            >
              <Download size={15} /> Export CSV
            </button>
          )}
        </div>
      </div>

      <div className="admin-stats-grid admin-stats-five">
        <div className="stat-card">
          <span className="stat-icon violet"><Users size={17} /></span>
          <strong>{stats.total}</strong>
          <b>Total accounts</b>
          <small>{stats.studentCount} students</small>
        </div>
        <div className="stat-card">
          <span className="stat-icon green"><BookOpen size={17} /></span>
          <strong>{stats.activeRecently}</strong>
          <b>Active (7 days)</b>
          <small>Signed in or studied</small>
        </div>
        <div className="stat-card">
          <span className="stat-icon violet"><TrendingUp size={17} /></span>
          <strong>{stats.avgPercent}%</strong>
          <b>Avg. progress</b>
          <small>Across {totalLessons} topics</small>
        </div>
        <div className="stat-card">
          <span className="stat-icon green"><ClipboardCheck size={17} /></span>
          <strong>{stats.quizCount}</strong>
          <b>Quiz attempts</b>
          <small>{stats.avgQuizScore === null ? 'No scores yet' : `${stats.avgQuizScore}% avg`}</small>
        </div>
        <div className="stat-card">
          <span className="stat-icon violet"><MessageSquare size={17} /></span>
          <strong>{stats.openQuestions}</strong>
          <b>Open questions</b>
          <small>{questions.length} total Q&amp;A</small>
        </div>
      </div>

      <div className="admin-view-tabs" role="tablist" aria-label="Admin views">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'users'}
          className={activeTab === 'users' ? 'active' : ''}
          onClick={() => { setActiveTab('users'); setSearch(''); }}
        >
          <Users size={14} /> Users ({users.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'quizzes'}
          className={activeTab === 'quizzes' ? 'active' : ''}
          onClick={() => { setActiveTab('quizzes'); setSearch(''); }}
        >
          <Trophy size={14} /> Quizzes ({attempts.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'questions'}
          className={activeTab === 'questions' ? 'active' : ''}
          onClick={() => { setActiveTab('questions'); setSearch(''); }}
        >
          <MessageSquare size={14} /> Q&amp;A {stats.openQuestions > 0 && <span className="tab-dot">{stats.openQuestions}</span>}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'announcements'}
          className={activeTab === 'announcements' ? 'active' : ''}
          onClick={() => { setActiveTab('announcements'); setSearch(''); }}
        >
          <Megaphone size={14} /> Notices ({announcements.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'audit'}
          className={activeTab === 'audit' ? 'active' : ''}
          onClick={() => { setActiveTab('audit'); setSearch(''); }}
        >
          <History size={14} /> Audit ({auditLogs.length})
        </button>
      </div>

      <div className="admin-table-card">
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

        {(activeTab === 'users' || activeTab === 'quizzes' || activeTab === 'questions') && (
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
                    : activeTab === 'quizzes'
                      ? 'Search by student, email, or topic...'
                      : 'Search questions...'
                }
              />
            </label>
            {activeTab === 'users' && (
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
            )}
            {activeTab === 'quizzes' && (
              <div className="admin-filter-group" role="group" aria-label="Filter by quiz type">
                {[['all', 'All'], ['full', '25-Q Quiz'], ['topic', 'Topic']].map(([val, label]) => (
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
            {activeTab === 'questions' && (
              <div className="admin-filter-group" role="group" aria-label="Filter by status">
                {[['all', 'All'], ['open', 'Open'], ['answered', 'Answered']].map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    className={questionFilter === val ? 'active' : ''}
                    onClick={() => setQuestionFilter(val)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {loading ? (
          <div className="admin-empty-state">Loading data from yca-api...</div>
        ) : activeTab === 'users' ? (
          filteredUsers.length === 0 ? (
            <div className="admin-empty-state">No users found.</div>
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
                    <th className="admin-actions-col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((u) => {
                    const doneCount = u.completed_lessons.length;
                    const pct = totalLessons ? Math.round((doneCount / totalLessons) * 100) : 0;
                    const qSum = computeUserQuizSummary(attemptsByUser.get(u.id));
                    const savedCodeCount = snippetCounts[u.id] || 0;
                    const isSelf = currentUser?.id === u.id;
                    const canManage = u.role !== 'admin' && !isSelf;
                    return (
                      <tr key={u.id}>
                        <td>
                          <div className="admin-user-cell">
                            <span className={`admin-avatar ${u.role === 'admin' ? 'is-admin' : ''}`}>
                              {getInitials(u.full_name, u.email)}
                            </span>
                            <div>
                              <strong>{u.full_name || 'Unnamed user'}</strong>
                              <small className="admin-sub-date">
                                Joined {formatDate(u.created_at)}
                                {savedCodeCount > 0 && ` · ${savedCodeCount} saved code`}
                              </small>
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
                            <span>{doneCount}/{totalLessons} ({pct}%)</span>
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
                          {canManage ? (
                            <div className="admin-row-actions">
                              <button
                                type="button"
                                className="admin-reset-btn"
                                onClick={() => { setError(''); setNotice(''); setPendingReset(u); }}
                                disabled={busyUserId === u.id}
                                title="Reset lesson progress"
                                aria-label={`Reset progress for ${u.full_name || u.email}`}
                              >
                                <RotateCcw size={13} />
                              </button>
                              <button
                                type="button"
                                className="admin-remove-btn"
                                onClick={() => { setError(''); setNotice(''); setPendingDelete(u); }}
                                disabled={busyUserId === u.id}
                                aria-label={`Remove ${u.full_name || u.email}`}
                              >
                                <Trash2 size={14} />
                                <span>Remove</span>
                              </button>
                            </div>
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
        ) : activeTab === 'quizzes' ? (
          filteredAttempts.length === 0 ? (
            <div className="admin-empty-state">No quiz attempts recorded yet.</div>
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
                        <td>{a.score} / {a.total_questions}</td>
                        <td><span className={`score-pill ${pct >= 60 ? 'pass' : 'retry'}`}>{pct}%</span></td>
                        <td>{formatDateTime(a.created_at)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )
        ) : activeTab === 'questions' ? (
          filteredQuestions.length === 0 ? (
            <div className="admin-empty-state">No student questions yet.</div>
          ) : (
            <div className="admin-qa-list">
              {filteredQuestions.map((q) => {
                const u = userMap.get(q.user_id);
                return (
                  <article className={`admin-qa-card ${q.status}`} key={q.id}>
                    <div className="admin-qa-head">
                      <div>
                        <strong>{u?.full_name || 'Student'}</strong>
                        <small>{u?.email || ''} · {q.topic || 'General Python'} · {formatDateTime(q.created_at)}</small>
                      </div>
                      <div className="admin-row-actions">
                        <span className={`role-badge ${q.status === 'answered' ? 'student' : 'admin'}`}>
                          {q.status === 'answered' ? 'Answered' : 'Open'}
                        </span>
                        <button
                          type="button"
                          className="admin-reset-btn"
                          onClick={() => handleDeleteQuestion(q.id)}
                          aria-label="Delete question"
                          title="Delete question"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                    <p className="admin-qa-text">{q.question}</p>
                    {q.answer && (
                      <div className="admin-qa-answer">
                        <b>Your reply:</b> {q.answer}
                      </div>
                    )}
                    <div className="admin-qa-reply-box">
                      <input
                        type="text"
                        placeholder={q.answer ? 'Update your reply...' : 'Write a reply to this student...'}
                        value={replyDrafts[q.id] || ''}
                        onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [q.id]: e.target.value }))}
                      />
                      <button
                        type="button"
                        className="primary-btn"
                        disabled={replyingId === q.id}
                        onClick={() => handleReplyQuestion(q)}
                      >
                        <Send size={13} /> {replyingId === q.id ? 'Sending...' : 'Reply'}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )
        ) : activeTab === 'announcements' ? (
          <div className="admin-announcements-panel">
            <form className="admin-announcement-form" onSubmit={handleCreateAnnouncement}>
              <h3>Post a class notice</h3>
              <input
                type="text"
                placeholder="Notice title (e.g. Homework for Friday)"
                value={annTitle}
                onChange={(e) => setAnnTitle(e.target.value)}
                required
                minLength={2}
                maxLength={140}
              />
              <textarea
                rows={3}
                placeholder="Write the message students will see on the home page..."
                value={annBody}
                onChange={(e) => setAnnBody(e.target.value)}
                required
                minLength={2}
                maxLength={2000}
              />
              <div className="admin-announcement-form-foot">
                <label className="admin-pin-check">
                  <input
                    type="checkbox"
                    checked={annPinned}
                    onChange={(e) => setAnnPinned(e.target.checked)}
                  />
                  <span><Pin size={12} /> Pin to top</span>
                </label>
                <button type="submit" className="primary-btn" disabled={postingAnn}>
                  <Megaphone size={14} /> {postingAnn ? 'Posting...' : 'Post notice'}
                </button>
              </div>
            </form>

            {announcements.length === 0 ? (
              <div className="admin-empty-state">No announcements posted yet.</div>
            ) : (
              <div className="admin-qa-list">
                {announcements.map((item) => (
                  <article className={`admin-qa-card ${item.pinned ? 'is-pinned' : ''}`} key={item.id}>
                    <div className="admin-qa-head">
                      <div>
                        <strong>{item.title}</strong>
                        <small>{formatDateTime(item.created_at)}</small>
                      </div>
                      <div className="admin-row-actions">
                        <button
                          type="button"
                          className={`admin-reset-btn ${item.pinned ? 'is-pinned-btn' : ''}`}
                          onClick={() => handleTogglePin(item)}
                          title={item.pinned ? 'Unpin notice' : 'Pin notice'}
                        >
                          <Pin size={13} />
                        </button>
                        <button
                          type="button"
                          className="admin-remove-btn"
                          onClick={() => handleDeleteAnnouncement(item.id)}
                        >
                          <Trash2 size={13} /> Delete
                        </button>
                      </div>
                    </div>
                    <p className="admin-qa-text">{item.body}</p>
                  </article>
                ))}
              </div>
            )}
          </div>
        ) : (
          auditLogs.length === 0 ? (
            <div className="admin-empty-state">No admin actions recorded yet.</div>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Action</th>
                    <th>Admin</th>
                    <th>Target</th>
                    <th>Details</th>
                    <th>When</th>
                  </tr>
                </thead>
                <tbody>
                  {auditLogs.map((log) => {
                    const adminUser = userMap.get(log.admin_id);
                    const detailText = log.details?.email || log.details?.title || log.details?.topic || '—';
                    return (
                      <tr key={log.id}>
                        <td><span className="role-badge admin">{formatAuditAction(log.action)}</span></td>
                        <td>{adminUser?.full_name || 'Admin'}</td>
                        <td className="admin-email-cell">{log.target_type}</td>
                        <td className="admin-email-cell">{detailText}</td>
                        <td>{formatDateTime(log.created_at)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )
        )}

        <p className="admin-footnote">
          <Code2 size={12} style={{ verticalAlign: '-2px', marginRight: 5 }} />
          All admin mutations run through the <b>yca-api</b> Edge Function and are logged in an
          immutable audit trail.
        </p>
      </div>

      {viewingQuizUser && (
        <div className="admin-modal-backdrop" role="presentation" onClick={() => setViewingQuizUser(null)}>
          <div className="admin-modal admin-quiz-modal" role="dialog" aria-modal="true" aria-labelledby="student-quiz-modal-title" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="admin-modal-close" onClick={() => setViewingQuizUser(null)} aria-label="Close dialog">
              <X size={16} />
            </button>
            <div className="admin-quiz-modal-head">
              <span className="admin-avatar">{getInitials(viewingQuizUser.full_name, viewingQuizUser.email)}</span>
              <div>
                <h2 id="student-quiz-modal-title">{viewingQuizUser.full_name || 'Student'}</h2>
                <small>{viewingQuizUser.email}</small>
              </div>
            </div>
            <div className="admin-quiz-modal-body">
              <table className="admin-table">
                <thead>
                  <tr><th>Type</th><th>Topic</th><th>Score</th><th>Result</th><th>Date</th></tr>
                </thead>
                <tbody>
                  {viewingAttempts.map((a) => {
                    const pct = a.total_questions ? Math.round((a.score / a.total_questions) * 100) : 0;
                    return (
                      <tr key={a.id}>
                        <td><span className={`quiz-type-badge ${a.quiz_type}`}>{a.quiz_type === 'full' ? '25-Q Quiz' : 'Topic'}</span></td>
                        <td>{a.topic || 'Python Quiz'}</td>
                        <td>{a.score} / {a.total_questions}</td>
                        <td><span className={`score-pill ${pct >= 60 ? 'pass' : 'retry'}`}>{pct}%</span></td>
                        <td>{formatDateTime(a.created_at)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="admin-modal-actions">
              <button type="button" className="primary-btn" onClick={() => setViewingQuizUser(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {pendingReset && (
        <div className="admin-modal-backdrop" role="presentation" onClick={() => { if (!busyUserId) setPendingReset(null); }}>
          <div className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="reset-progress-title" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="admin-modal-close" onClick={() => setPendingReset(null)} disabled={Boolean(busyUserId)} aria-label="Close dialog">
              <X size={16} />
            </button>
            <div className="admin-modal-icon" style={{ background: 'var(--soft)', color: 'var(--accent)' }}>
              <RotateCcw size={22} />
            </div>
            <h2 id="reset-progress-title">Reset lesson progress?</h2>
            <p>
              This resets all completed lessons to 0 for <strong>{pendingReset.full_name || pendingReset.email}</strong>. Their account and quiz history stay safe.
            </p>
            <div className="admin-modal-actions">
              <button type="button" className="admin-ghost-btn" onClick={() => setPendingReset(null)} disabled={Boolean(busyUserId)}>Cancel</button>
              <button type="button" className="primary-btn" onClick={handleConfirmReset} disabled={Boolean(busyUserId)}>
                <RotateCcw size={14} /> {busyUserId ? 'Resetting...' : 'Reset progress'}
              </button>
            </div>
          </div>
        </div>
      )}

      {pendingDelete && (
        <div className="admin-modal-backdrop" role="presentation" onClick={() => { if (!busyUserId) setPendingDelete(null); }}>
          <div className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="remove-student-title" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="admin-modal-close" onClick={() => setPendingDelete(null)} disabled={Boolean(busyUserId)} aria-label="Close dialog">
              <X size={16} />
            </button>
            <div className="admin-modal-icon">
              <Trash2 size={22} />
            </div>
            <h2 id="remove-student-title">Remove student?</h2>
            <p>
              You are about to permanently remove <strong>{pendingDelete.full_name || pendingDelete.email}</strong> (<span>{pendingDelete.email}</span>). Their login access, progress, saved code, quiz history, and questions will be deleted immediately.
            </p>
            <div className="admin-modal-actions">
              <button type="button" className="admin-ghost-btn" onClick={() => setPendingDelete(null)} disabled={Boolean(busyUserId)}>Cancel</button>
              <button type="button" className="admin-danger-btn" onClick={handleConfirmDelete} disabled={Boolean(busyUserId)}>
                <Trash2 size={14} /> {busyUserId ? 'Removing...' : 'Remove student'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
