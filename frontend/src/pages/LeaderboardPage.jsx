/**
 * Leaderboard Page
 */
import React, { useState, useEffect } from 'react';
import { leaderboardAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { PageLoader } from '../components/common';

export const LeaderboardPage = () => {
  const { user }  = useAuth();
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    leaderboardAPI.get(20)
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader message="Loading leaderboard…" />;

  const medals = ['🥇', '🥈', '🥉'];
  const levelColors = { easy: 'var(--accent3)', medium: 'var(--accent4)', hard: 'var(--accent2)' };

  return (
    <div className="page-wrap" style={{ maxWidth: 800 }}>
      <div className="fade-up" style={{ textAlign: 'center', marginBottom: 36 }}>
        <div className="section-label">🏆 Rankings</div>
        <h1 className="hero-title">Leaderboard</h1>
        <p style={{ color: 'var(--text2)', marginTop: 8 }}>
          Your rank: <span style={{ color: 'var(--accent)', fontWeight: 700 }}>#{data?.myRank || '—'}</span> with <span style={{ color: 'var(--accent)', fontWeight: 700 }}>{data?.myPoints || 0}</span> points
        </p>
      </div>

      <div className="card fade-up-1">
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
          <thead>
            <tr>
              {['Rank', 'Student', 'Points', 'Tests', 'Avg Score', 'Level', 'Streak'].map((h) => (
                <th key={h} style={{ textAlign: 'left', padding: '12px 16px', fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: 1, borderBottom: '1px solid var(--border)' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(data?.leaderboard || []).map((entry) => (
              <tr
                key={entry.rank}
                style={{
                  borderBottom: '1px solid var(--border)',
                  background: entry.isCurrentUser ? 'rgba(108,99,255,0.07)' : 'transparent',
                  transition: 'background 0.15s',
                }}
                onMouseEnter={(e) => { if (!entry.isCurrentUser) e.currentTarget.style.background = 'var(--surface2)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = entry.isCurrentUser ? 'rgba(108,99,255,0.07)' : 'transparent'; }}
              >
                <td style={{ padding: '14px 16px', fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: 18 }}>
                  {medals[entry.rank - 1] || entry.rank}
                </td>
                <td style={{ padding: '14px 16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'linear-gradient(135deg,var(--accent),var(--accent2))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-head)', fontWeight: 700, fontSize: 13, color: '#fff', flexShrink: 0 }}>
                      {entry.name[0].toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontWeight: 600 }}>{entry.name} {entry.isCurrentUser && <span style={{ color: 'var(--accent)', fontSize: 11 }}>(you)</span>}</div>
                    </div>
                  </div>
                </td>
                <td style={{ padding: '14px 16px' }}>
                  <span style={{ fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: 18, color: 'var(--accent)' }}>{entry.totalPoints}</span>
                </td>
                <td style={{ padding: '14px 16px', color: 'var(--text2)' }}>{entry.totalTestsTaken}</td>
                <td style={{ padding: '14px 16px', fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--accent3)' }}>{entry.averageScore}%</td>
                <td style={{ padding: '14px 16px' }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: levelColors[entry.currentLevel], textTransform: 'capitalize' }}>{entry.currentLevel}</span>
                </td>
                <td style={{ padding: '14px 16px', color: 'var(--accent4)', fontWeight: 600 }}>🔥 {entry.streak}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

