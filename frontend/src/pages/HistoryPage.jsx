/**
 * Test History Page
 */
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { resultAPI } from '../services/api';
import { PageLoader, DiffBadge, scoreColor, EmptyState } from '../components/common';

export const HistoryPage = () => {
  const navigate = useNavigate();
  const [tests,   setTests]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [page,    setPage]    = useState(1);
  const [totalPages, setTotal] = useState(1);

  const fetchPage = (p) => {
    setLoading(true);
    resultAPI.history({ page: p, limit: 10 })
      .then((res) => {
        setTests(res.tests || []);
        setTotal(res.pagination?.totalPages || 1);
        setPage(p);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchPage(1); }, []);

  if (loading) return <PageLoader message="Loading history…" />;

  return (
    <div className="page-wrap">
      <div className="fade-up" style={{ marginBottom: 32 }}>
        <h1 className="hero-title">Test <span className="gradient-text">History</span></h1>
        <p style={{ color: 'var(--text2)', marginTop: 8 }}>{tests.length ? `Showing ${tests.length} tests` : 'No tests yet'}</p>
      </div>

      {tests.length === 0 ? (
        <EmptyState icon="📋" title="No tests yet" description="Take your first mock test to see history here"
          action={<button className="btn btn-primary" onClick={() => navigate('/test')}>Start Test</button>} />
      ) : (
        <div className="card fade-up-1">
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
            <thead>
              <tr>
                {['Company', 'Difficulty', 'Score', 'Aptitude', 'Coding', 'Time', 'Date', ''].map((h) => (
                  <th key={h} style={{ textAlign: 'left', padding: '12px 14px', fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: 1, borderBottom: '1px solid var(--border)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tests.map((t) => {
                const mins = Math.floor((t.timeTakenSeconds || 0) / 60);
                const secs = (t.timeTakenSeconds || 0) % 60;
                return (
                  <tr key={t._id} style={{ borderBottom: '1px solid var(--border)', cursor: 'pointer', transition: 'background 0.15s' }}
                    onMouseEnter={(e) => e.currentTarget.style.background = 'var(--surface2)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                    onClick={() => navigate('/result/' + t._id)}>
                    <td style={{ padding: '14px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 36, height: 36, borderRadius: 8, background: 'var(--surface3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-head)', fontWeight: 700, fontSize: 12 }}>
                          {t.company?.slice(0, 2).toUpperCase()}
                        </div>
                        <span style={{ fontWeight: 600 }}>{t.company}</span>
                      </div>
                    </td>
                    <td style={{ padding: '14px' }}><DiffBadge difficulty={t.difficulty} /></td>
                    <td style={{ padding: '14px', fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: 20, color: scoreColor(t.score?.total || 0) }}>{t.score?.total || 0}%</td>
                    <td style={{ padding: '14px', fontFamily: 'var(--font-mono)', color: 'var(--accent)', fontWeight: 600 }}>{t.score?.aptitude || 0}%</td>
                    <td style={{ padding: '14px', fontFamily: 'var(--font-mono)', color: 'var(--accent2)', fontWeight: 600 }}>{t.score?.coding || 0}%</td>
                    <td style={{ padding: '14px', color: 'var(--text3)', fontSize: 13 }}>{mins}m {secs}s</td>
                    <td style={{ padding: '14px', color: 'var(--text3)', fontSize: 12 }}>
                      {new Date(t.submittedAt || t.createdAt).toLocaleDateString()}
                    </td>
                    <td style={{ padding: '14px', color: 'var(--accent)', fontSize: 13 }}>View →</td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginTop: 24, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
              <button className="btn btn-ghost btn-sm" disabled={page === 1} onClick={() => fetchPage(page - 1)}>← Prev</button>
              <span style={{ padding: '8px 16px', color: 'var(--text2)', fontSize: 14 }}>Page {page} of {totalPages}</span>
              <button className="btn btn-ghost btn-sm" disabled={page === totalPages} onClick={() => fetchPage(page + 1)}>Next →</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
