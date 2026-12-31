import React from 'react';
import { LogOut, Moon, Search, ShieldCheck, Sun } from 'lucide-react';

export default function Header({
  title,
  query,
  setQuery,
  dark,
  setDark,
  onSearch,
  displayName = 'Young Coder',
  isAdmin = false,
  onSignOut,
}) {
  const initial = (displayName || 'Y').trim().charAt(0).toUpperCase() || 'Y';

  return (
    <header className="topbar docs-topbar">
      <div className="crumb">
        <span>YCA Docs</span>
        <b>/</b>
        <strong>{title}</strong>
      </div>
      <div className="topbar-actions">
        <label className="search-field docs-search">
          <Search size={17} />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              onSearch(e.target.value);
            }}
            placeholder="Search Python documentation..."
          />
          <kbd>⌘ K</kbd>
        </label>
        <button
          className="icon-btn"
          onClick={() => setDark(!dark)}
          aria-label="Toggle theme"
          title="Toggle theme"
        >
          {dark ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <div className="student-chip" title={displayName}>
          <span>{initial}</span>
          <b className="student-chip-name">{displayName}</b>
          {isAdmin && (
            <small className="student-chip-admin">
              <ShieldCheck size={11} /> Admin
            </small>
          )}
        </div>
        {onSignOut && (
          <button
            className="logout-btn"
            onClick={onSignOut}
            aria-label="Log out"
            title="Log out"
          >
            <LogOut size={16} />
            <span>Log out</span>
          </button>
        )}
      </div>
    </header>
  );
}
