import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Code2,
  Database,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Moon,
  Sparkles,
  Sun,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function AuthPage({ dark, setDark }) {
  const { isConfigured, signIn, signUp } = useAuth();
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setSuccess('');
    setConfirmPassword('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!isConfigured) {
      setError('Supabase is not connected yet. Add your VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env first.');
      return;
    }

    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setError('Please enter your email address.');
      return;
    }

    if (mode === 'signup') {
      if (fullName.trim().length < 2) {
        setError('Please enter your full name.');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters long.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match. Please check and try again.');
        return;
      }
    } else if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'signup') {
        const { data, error: signUpError } = await signUp({
          fullName,
          email: cleanEmail,
          password,
        });
        if (signUpError) {
          setError(signUpError.message || 'Could not create your account. Please try again.');
        } else if (!data?.session) {
          setSuccess(
            'Account created! Please check your email inbox and click the confirmation link, then come back to log in.'
          );
          setPassword('');
          setConfirmPassword('');
        }
      } else {
        const { error: signInError } = await signIn({
          email: cleanEmail,
          password,
        });
        if (signInError) {
          setError(
            signInError.message === 'Invalid login credentials'
              ? 'Wrong email or password. Please try again.'
              : signInError.message || 'Could not log you in. Please try again.'
          );
        }
      }
    } catch {
      setError('Something went wrong. Please check your internet connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-shell">
      <button
        className="icon-btn auth-theme-toggle"
        onClick={() => setDark(!dark)}
        aria-label="Toggle theme"
      >
        {dark ? <Sun size={18} /> : <Moon size={18} />}
      </button>

      <div className="auth-layout">
        <section className="auth-brand-panel">
          <div className="auth-brand-top">
            <img
              className="auth-logo"
              src="/assets/brand/yca-logo.png"
              alt="Young Crafts Academy"
            />
            <span className="eyebrow">
              <Sparkles size={13} /> YOUNG CRAFTS ACADEMY · PYTHON DOCS
            </span>
            <h1>
              Learn Python with <em>Ekendra Sir.</em>
            </h1>
            <p>
              Sign in to unlock all 141 beginner-friendly guides, run real Python examples in your
              browser, and save your learning progress automatically across devices.
            </p>
          </div>

          <ul className="auth-highlights">
            <li>
              <span>
                <BookOpen size={16} />
              </span>
              <div>
                <b>141 interactive guides</b>
                <small>Python Basics, Turtle, Tkinter & AI projects</small>
              </div>
            </li>
            <li>
              <span>
                <Code2 size={16} />
              </span>
              <div>
                <b>Built-in Python playground</b>
                <small>Edit and run code directly inside each lesson</small>
              </div>
            </li>
            <li>
              <span>
                <Database size={16} />
              </span>
              <div>
                <b>Synced to your account</b>
                <small>Your completed lessons and achievements stay saved</small>
              </div>
            </li>
          </ul>

          <div className="auth-mentor-strip">
            <img src="/assets/mentor/ekendra-sir-avatar.png" alt="Ekendra Sir" />
            <div>
              <b>Hi, I&apos;m Ekendra Sir!</b>
              <span>Log in to continue where you left off.</span>
            </div>
          </div>
        </section>

        <section className="auth-card-panel">
          <div className="auth-card">
            <div className="auth-tabs" role="tablist" aria-label="Account access">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                className={mode === 'login' ? 'active' : ''}
                onClick={() => switchMode('login')}
              >
                Log in
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signup'}
                className={mode === 'signup' ? 'active' : ''}
                onClick={() => switchMode('signup')}
              >
                Sign up
              </button>
            </div>

            <div className="auth-card-heading">
              <h2>{mode === 'login' ? 'Welcome back!' : 'Create your account'}</h2>
              <p>
                {mode === 'login'
                  ? 'Enter your email and password to open the Python documentation.'
                  : 'Join Young Crafts Academy to start learning and track your progress.'}
              </p>
            </div>

            {!isConfigured && (
              <div className="auth-setup-banner">
                <Database size={18} />
                <div>
                  <b>Database setup needed</b>
                  <p>
                    Copy <code>.env.example</code> to <code>.env</code>, add your Supabase project
                    URL and anon key, then run <code>supabase/schema.sql</code> in the Supabase SQL
                    Editor. Restart the dev server after saving <code>.env</code>.
                  </p>
                </div>
              </div>
            )}

            {error && (
              <div className="auth-alert error" role="alert">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="auth-alert success" role="status">
                <CheckCircle2 size={16} />
                <span>{success}</span>
              </div>
            )}

            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              {mode === 'signup' && (
                <label className="auth-field">
                  <span>Full name</span>
                  <div className="auth-input-wrap">
                    <User size={16} />
                    <input
                      type="text"
                      name="fullName"
                      autoComplete="name"
                      placeholder="e.g. Aarav Sharma"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                    />
                  </div>
                </label>
              )}

              <label className="auth-field">
                <span>Email address</span>
                <div className="auth-input-wrap">
                  <Mail size={16} />
                  <input
                    type="email"
                    name="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </label>

              <label className="auth-field">
                <span>Password</span>
                <div className="auth-input-wrap">
                  <Lock size={16} />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    placeholder={mode === 'login' ? 'Enter your password' : 'At least 6 characters'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="auth-eye-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </label>

              {mode === 'signup' && (
                <label className="auth-field">
                  <span>Confirm password</span>
                  <div className="auth-input-wrap">
                    <Lock size={16} />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="confirmPassword"
                      autoComplete="new-password"
                      placeholder="Re-enter your password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                    />
                  </div>
                </label>
              )}

              <button
                type="submit"
                className="primary-btn auth-submit-btn"
                disabled={submitting || !isConfigured}
              >
                {submitting
                  ? mode === 'login'
                    ? 'Logging in...'
                    : 'Creating account...'
                  : mode === 'login'
                    ? 'Log in to Docs'
                    : 'Create student account'}
                {!submitting && <ArrowRight size={16} />}
              </button>
            </form>

            <p className="auth-switch-copy">
              {mode === 'login' ? "Don't have an account yet?" : 'Already have an account?'}{' '}
              <button
                type="button"
                className="auth-inline-link"
                onClick={() => switchMode(mode === 'login' ? 'signup' : 'login')}
              >
                {mode === 'login' ? 'Sign up' : 'Log in'}
              </button>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
