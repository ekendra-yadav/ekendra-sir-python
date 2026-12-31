import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Download,
  RefreshCw,
  Search,
  ShieldCheck,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { supabase } from '../lib/supabase.js';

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

export default function AdminPage({ totalLessons }) {
  const { isAdmin } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  const fetchUsers = useCallback(async () => {
    if (!isAdmin || !supabase) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');

    const { data, error: fetchError } = await supabase
      .from('profiles')
      .select('id, full_name, email, role, completed_lessons, created_at, last_seen_at')
      .order('created_at', { ascending: false });

    if (fetchError) {
      console.error('Admin fetch users failed:', fetchError);
      setError('Could not load users from Supabase. Verify your admin role and RLS policies.');
      setUsers([]);
    } else {
      setUsers(
        (data || []).map((row) => ({
          ...row,
          completed_lessons: Array.isArray(row.completed_lessons) ? row.completed_lessons : [],
        }))
      );
    }

    setLoading(false);
  }, [isAdmin]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      if (!q) return true;
      return `${u.full_name || ''} ${u.email || ''}`.toLowerCase().includes(q);
    });
  }, [users, search, roleFilter]);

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
    return { total, studentCount: students.length, activeRecently, avgPercent };
  }, [users, totalLessons]);

  const handleExportCsv = () => {
    const headers = ['Full Name', 'Email', 'Role', 'Lessons Completed', 'Progress %', 'Joined', 'Last Active'];
    const rows = filteredUsers.map((u) => {
      const count = u.completed_lessons.length;
      const pct = totalLessons ? Math.round((count / totalLessons) * 100) : 0;
      return [
        u.full_name || '',
        u.email || '',
        u.role,
        count,
        `${pct}%`,
        u.created_at || '',
        u.last_seen_at || '',
      ]
        .map(escapeCsvCell)
        .join(',');
    });
    const csv = [headers.map(escapeCsvCell).join(','), ...rows].join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `yca-users-${new Date().toISOString().slice(0, 10)}.csv`;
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

  return (
    <div className="admin-page">
      <div className="admin-header">
        <div>
          <div className="eyebrow">
            <ShieldCheck size={13} /> ADMIN ONLY · PROTECTED BY SUPABASE RLS
          </div>
          <h1>Registered Users</h1>
          <p>View every student signed up on Young Crafts Academy and track their lesson progress.</p>
        </div>
        <div className="admin-header-actions">
          <button type="button" className="admin-ghost-btn" onClick={fetchUsers} disabled={loading}>
            <RefreshCw size={15} className={loading ? 'spin' : ''} /> Refresh
          </button>
          <button
            type="button"
            className="primary-btn"
            onClick={handleExportCsv}
            disabled={!filteredUsers.length}
          >
            <Download size={15} /> Export CSV
          </button>
        </div>
      </div>

      <div className="admin-stats-grid">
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
          <b>Avg. student progress</b>
          <small>Across {totalLessons} topics</small>
        </div>
      </div>

      <div className="admin-table-card">
        <div className="admin-toolbar">
          <label className="admin-search">
            <Search size={15} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or email..."
            />
          </label>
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
        </div>

        {error && (
          <div className="auth-alert error admin-inline-alert" role="alert">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="admin-empty-state">Loading users from Supabase...</div>
        ) : filteredUsers.length === 0 ? (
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
                  <th>Joined</th>
                  <th>Last Active</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => {
                  const doneCount = u.completed_lessons.length;
                  const pct = totalLessons ? Math.round((doneCount / totalLessons) * 100) : 0;
                  return (
                    <tr key={u.id}>
                      <td>
                        <div className="admin-user-cell">
                          <span className={`admin-avatar ${u.role === 'admin' ? 'is-admin' : ''}`}>
                            {getInitials(u.full_name, u.email)}
                          </span>
                          <strong>{u.full_name || 'Unnamed user'}</strong>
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
                      <td>{formatDate(u.created_at)}</td>
                      <td>{formatDateTime(u.last_seen_at)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <p className="admin-footnote">
          Tip: You can also manage passwords or delete accounts directly inside your Supabase
          Dashboard under <b>Authentication → Users</b>.
        </p>
      </div>
    </div>
  );
}
