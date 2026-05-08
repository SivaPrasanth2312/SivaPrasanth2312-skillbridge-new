/**
 * Dashboard Page — Stats, history, progress charts
 */
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, Cell,
} from 'recharts';
import { dashboardAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { PageLoader, DiffBadge, scoreColor, EmptyState } from '../components/common';

const levelColors = { easy: 'var(--accent3)', medium: 'var(--accent4)', hard: 'var(--accent2)' };

export const DashboardPage = () => {
  const { user }  = useAuth();
  const navigate  = useNavigate();
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardAPI.stats()
      .then((res) => setData(res.dashboard))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader message="Loading your dashboard…" />;

  const dash = data || {};
  const { summary = {}, scoreTimeline = [], topWeakAreas = [], companyBreakdown = [], recentTests = [], difficultyDistribution = {} } = dash;

  return (
    <div className="page-wrap">
      {/* Greeting */}
      <div className="fade-up" style={{ marginBottom: 32 }}>
        <div style={{ color: 'var(--text3)', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
          👋 Welcome back
        </div>
        <h1 style={{ fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: 34 }}>
          {user?.name}<span className="gradient-text">'s Dashboard</span>
        </h1>
        <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
          <span className="badge badge-accent">Level: {user?.currentLevel || 'easy'}</span>
          <span className="badge badge-success">🔥 {user?.streak || 0} day streak</span>
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid-4 fade-up-1" style={{ marginBottom: 32 }}>
        {[
          { icon: '🔍', label: 'Search Company', path: '/search',   bg: 'var(--accent)' },
          { icon: '⚡', label: 'Mock Test',       path: '/test',     bg: 'var(--accent2)' },
          { icon: '🎯', label: 'Practice',        path: '/practice', bg: 'var(--accent4)' },
          { icon: '📅', label: 'Daily Challenge', path: '/daily',    bg: 'var(--accent3)' },
        ].map((a) => (
          <button key={a.label} onClick={() => navigate(a.path)}
            style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '16px 20px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s' }}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = a.bg; e.currentTarget.style.boxShadow = `0 0 20px ${a.bg}25`; }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.boxShadow = 'none'; }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: a.bg + '20', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>{a.icon}</div>
            <div style={{ fontFamily: 'var(--font-head)', fontWeight: 700, fontSize: 14, color: 'var(--text)' }}>{a.label}</div>
          </button>
        ))}
      </div>

      {/* Stats row */}
      <div className="grid-4 fade-up-1" style={{ marginBottom: 32 }}>
        {[
          { val: summary.totalTests || 0,             lbl: 'Tests Taken',    color: 'var(--accent)' },
          { val: `${summary.avgScore || 0}%`,          lbl: 'Avg Score',     color: 'var(--accent3)' },
          { val: `${summary.bestScore || 0}%`,         lbl: 'Best Score',    color: 'var(--accent4)' },
          { val: summary.totalPoints || 0,             lbl: 'Total Points',  color: 'var(--accent2)' },
        ].map((s) => (
          <div key={s.lbl} className="card" style={{ textAlign: 'center', padding: 24 }}>
            <div className="stat-val" style={{ color: s.color }}>{s.val}</div>
            <div className="stat-lbl">{s.lbl}</div>
          </div>
        ))}
      </div>

      <div className="grid-2 fade-up-2" style={{ marginBottom: 32 }}>
        {/* Score timeline chart */}
        <div className="card">
          <div className="section-label">Score History</div>
          {scoreTimeline.length === 0 ? (
            <EmptyState icon="📈" title="No tests yet" description="Take your first mock test to see progress" />
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={scoreTimeline} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="company" tick={{ fill: 'var(--text3)', fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fill: 'var(--text3)', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border2)', borderRadius: 8, fontSize: 12 }}
                  labelStyle={{ color: 'var(--text2)' }}
                  itemStyle={{ color: 'var(--accent)' }}
                />
                <Line type="monotone" dataKey="score" stroke="var(--accent)" strokeWidth={2.5} dot={{ fill: 'var(--accent)', r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Weak areas bar chart */}
        <div className="card">
          <div className="section-label">Top Weak Areas</div>
          {topWeakAreas.length === 0 ? (
            <EmptyState icon="💪" title="No weak areas yet!" description="Complete tests to see your skill gaps" />
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={topWeakAreas} layout="vertical" margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
                <XAxis type="number" tick={{ fill: 'var(--text3)', fontSize: 11 }} />
                <YAxis dataKey="area" type="category" width={120} tick={{ fill: 'var(--text2)', fontSize: 11 }} />
                <Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border2)', borderRadius: 8, fontSize: 12 }} />
                <Bar dataKey="count" fill="var(--accent2)" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Company breakdown */}
      {companyBreakdown.length > 0 && (
        <div className="card fade-up-2" style={{ marginBottom: 24 }}>
          <div className="section-label">Company Breakdown</div>
          <div style={{ overflow: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14, marginTop: 12 }}>
              <thead>
                <tr>
                  {['Company', 'Tests', 'Avg Score', 'Best Score'].map((h) => (
                    <th key={h} style={{ textAlign: 'left', padding: '10px 12px', fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: 1, borderBottom: '1px solid var(--border)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {companyBreakdown.map((c, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}
                    onMouseEnter={(e) => e.currentTarget.style.background = 'var(--surface2)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}>
                    <td style={{ padding: '12px', fontWeight: 600 }}>{c.company}</td>
                    <td style={{ padding: '12px', color: 'var(--text2)' }}>{c.tests}</td>
                    <td style={{ padding: '12px' }}>
                      <span style={{ color: scoreColor(c.avgScore), fontFamily: 'var(--font-mono)', fontWeight: 700 }}>{c.avgScore}%</span>
                    </td>
                    <td style={{ padding: '12px' }}>
                      <span style={{ color: scoreColor(c.bestScore), fontFamily: 'var(--font-mono)', fontWeight: 700 }}>{c.bestScore}%</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Recent tests */}
      <div className="card fade-up-3">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div className="section-label" style={{ margin: 0 }}>Recent Tests</div>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/history')}>View All</button>
        </div>
        {recentTests.length === 0 ? (
          <EmptyState icon="📋" title="No tests yet" description="Take your first mock test!" action={<button className="btn btn-primary btn-sm" onClick={() => navigate('/test')}>Start Test</button>} />
        ) : (
          recentTests.map((t, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 0', borderBottom: i < recentTests.length - 1 ? '1px solid var(--border)' : 'none', cursor: 'pointer' }}
              onClick={() => navigate('/result/' + t._id)}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ width: 42, height: 42, borderRadius: 10, background: 'var(--surface3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-head)', fontWeight: 700, fontSize: 13, color: 'var(--text2)' }}>
                  {t.company?.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{t.company} Mock Test</div>
                  <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 2 }}>
                    {new Date(t.submittedAt || t.createdAt).toLocaleDateString()} · <span style={{ textTransform: 'capitalize' }}>{t.difficulty}</span>
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <DiffBadge difficulty={t.difficulty || 'medium'} />
                <span style={{ fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: 22, color: scoreColor(t.score?.total || 0) }}>
                  {t.score?.total || 0}%
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
