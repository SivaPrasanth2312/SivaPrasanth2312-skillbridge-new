/**
 * Common reusable UI components
 */

import React from 'react';
import { useNavigate, useLocation, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/* ── Spinner ──────────────────────────────────────────────── */
export const Spinner = ({ size = 24, color }) => (
  <div
    className="spinner"
    style={{
      width: size,
      height: size,
      borderTopColor: color || 'var(--accent)',
    }}
  />
);

/* ── Full page loading ────────────────────────────────────── */
export const PageLoader = ({ message = 'Loading…' }) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: 20 }}>
    <Spinner size={44} />
    <div style={{ color: 'var(--text2)', fontSize: 15 }}>{message}</div>
  </div>
);

/* ── AI Thinking indicator ────────────────────────────────── */
export const AIThinking = ({ label = 'AI is thinking…' }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '20px 0', color: 'var(--text2)', fontSize: 14 }}>
    <div style={{ display: 'flex', gap: 5 }}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{
          width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)',
          animation: `pulse 1.2s ease ${i * 0.2}s infinite`,
        }} />
      ))}
    </div>
    <span>{label}</span>
  </div>
);

/* ── Donut Score Chart ─────────────────────────────────────── */
export const DonutScore = ({ score = 0, label = '', color = 'var(--accent)', size = 100 }) => {
  const r = (size / 2) - 8;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - Math.min(score, 100) / 100);
  return (
    <div className="donut-wrap" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--surface3)" strokeWidth="7" />
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth="7"
          strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1)' }} />
      </svg>
      <div className="donut-center">
        <div style={{ fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: size * 0.2, color: 'var(--text)' }}>{score}%</div>
        {label && <div style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1, marginTop: 2 }}>{label}</div>}
      </div>
    </div>
  );
};

/* ── Timer Ring ───────────────────────────────────────────── */
export const TimerRing = ({ total, remaining }) => {
  const size = 72, r = 30, circ = 2 * Math.PI * r;
  const ratio = remaining / total;
  const offset = circ * (1 - ratio);
  const mins = Math.floor(remaining / 60), secs = remaining % 60;
  const color = ratio > 0.5 ? 'var(--accent)' : ratio > 0.25 ? 'var(--accent4)' : 'var(--accent2)';
  return (
    <div className="timer-ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--surface3)" strokeWidth="5" />
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth="5"
          strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1s linear' }} />
      </svg>
      <div className="timer-val" style={{ fontSize: 14 }}>
        {String(mins).padStart(2,'0')}:{String(secs).padStart(2,'0')}
      </div>
    </div>
  );
};

/* ── Badge ────────────────────────────────────────────────── */
export const DiffBadge = ({ difficulty }) => (
  <span className={`badge badge-${difficulty}`}>{difficulty}</span>
);

/* ── Score colour helper ──────────────────────────────────── */
export const scoreColor = (s) => s >= 75 ? 'var(--accent3)' : s >= 50 ? 'var(--accent4)' : 'var(--accent2)';

/* ── Protected Route ──────────────────────────────────────── */
export const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace />;
  return children;
};

/* ── Navbar ───────────────────────────────────────────────── */
export const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/');

  const links = user
    ? [
        { path: '/dashboard',   label: 'Dashboard' },
        { path: '/search',      label: 'Prepare' },
        { path: '/daily',       label: 'Daily' },
        { path: '/leaderboard', label: 'Leaderboard' },
      ]
    : [];

  return (
    <nav className="navbar">
      <div className="nav-logo" onClick={() => navigate(user ? '/dashboard' : '/')}>
        Skill<span>Bridge</span>
      </div>
      <div className="nav-links">
        {links.map((l) => (
          <button key={l.path} className={`nav-link ${isActive(l.path) ? 'active' : ''}`}
            onClick={() => navigate(l.path)}>
            <span className="nav-link-label">{l.label}</span>
          </button>
        ))}

        {user ? (
          <>
            <div className="nav-sep" />
            <div className="nav-avatar" title={user.name}>{user.name[0].toUpperCase()}</div>
            <button className="nav-link" onClick={logout} title="Sign out">⎋</button>
          </>
        ) : (
          <>
            <button className="nav-link" onClick={() => navigate('/login')}>Login</button>
            <button className="btn btn-primary btn-sm" style={{ borderRadius: 8 }} onClick={() => navigate('/register')}>Get Started</button>
          </>
        )}
      </div>
    </nav>
  );
};

/* ── Empty State ──────────────────────────────────────────── */
export const EmptyState = ({ icon = '📭', title, description, action }) => (
  <div style={{ textAlign: 'center', padding: '60px 20px' }}>
    <div style={{ fontSize: 52, marginBottom: 16 }}>{icon}</div>
    <div style={{ fontFamily: 'var(--font-head)', fontWeight: 700, fontSize: 20, marginBottom: 8 }}>{title}</div>
    {description && <div style={{ color: 'var(--text2)', fontSize: 14, marginBottom: 24 }}>{description}</div>}
    {action}
  </div>
);
