/**
 * Result Page — Scores, AI feedback, skill gap, question review
 */
import React, { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { resultAPI } from '../services/api';
import { PageLoader, DonutScore, DiffBadge } from '../components/common';

const LETTERS = ['A', 'B', 'C', 'D'];

export const ResultPage = () => {
  const { testId }    = useParams();
  const location      = useLocation();
  const navigate      = useNavigate();
  const [result, setResult]   = useState(location.state || null);
  const [loading, setLoading] = useState(!location.state);
  const [tab, setTab]         = useState('summary');

  useEffect(() => {
    if (!result && testId) {
      resultAPI.getResult(testId)
        .then((res) => setResult(res.result))
        .catch(() => navigate('/dashboard'))
        .finally(() => setLoading(false));
    }
  }, [testId, result, navigate]);

  if (loading) return <PageLoader message="Loading your results…" />;
  if (!result) return null;

  const { score = {}, aiFeedback = {}, weakAreas = [], questions = [], company, difficulty, timeTakenSeconds = 0, pointsEarned = 0 } = result;
  const mins = Math.floor(timeTakenSeconds / 60), secs = timeTakenSeconds % 60;
  const verdictColors = { Excellent: 'var(--accent3)', Good: 'var(--accent)', 'Needs Improvement': 'var(--accent4)', Critical: 'var(--accent2)' };
  const vc = verdictColors[aiFeedback.verdict] || 'var(--accent)';

  const TABS = ['summary', 'review', 'feedback', 'study plan'];

  return (
    <div className="page-wrap">
      {/* Header */}
      <div className="fade-up" style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <div style={{ color: 'var(--text3)', fontSize: 13, marginBottom: 4 }}>Test Result</div>
            <h1 style={{ fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: 32 }}>
              {company} · <span className="gradient-text">{score.total}%</span>
            </h1>
            <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
              <DiffBadge difficulty={difficulty || 'medium'} />
              <span className="tag">⏱ {mins}m {secs}s</span>
              <span className="badge badge-accent">+{pointsEarned} pts</span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            <button className="btn btn-primary" onClick={() => navigate('/test', { state: { company } })}>Retake Test</button>
            <button className="btn btn-ghost" onClick={() => navigate('/dashboard')}>Dashboard</button>
          </div>
        </div>
      </div>

      {/* Verdict banner */}
      {aiFeedback.verdict && (
        <div className="card fade-up-1" style={{ marginBottom: 24, borderColor: vc + '44', background: vc + '08', display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ fontSize: 40 }}>{aiFeedback.verdictEmoji || '📊'}</div>
          <div>
            <div style={{ fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: 22, color: vc }}>{aiFeedback.verdict}</div>
            <div style={{ color: 'var(--text2)', fontSize: 14, marginTop: 4 }}>{aiFeedback.summary}</div>
            {aiFeedback.estimatedReadiness && <div style={{ marginTop: 6, color: vc, fontSize: 13, fontWeight: 600 }}>📈 {aiFeedback.estimatedReadiness}</div>}
          </div>
        </div>
      )}

      {/* Score donuts */}
      <div className="grid-3 fade-up-1" style={{ marginBottom: 32 }}>
        <div className="card" style={{ textAlign: 'center', padding: 28 }}>
          <DonutScore score={score.aptitude || 0} label="Aptitude" color="var(--accent)" size={110} />
          <div style={{ color: 'var(--text3)', fontSize: 12, marginTop: 8 }}>{score.correctAnswers || 0}/{(score.correctAnswers || 0) + (score.wrongAnswers || 0)} correct</div>
        </div>
        <div className="card" style={{ textAlign: 'center', padding: 28 }}>
          <DonutScore score={score.coding || 0} label="Coding" color="var(--accent2)" size={110} />
        </div>
        <div className="card" style={{ textAlign: 'center', padding: 28 }}>
          <DonutScore score={score.total || 0} label="Overall" color="var(--accent3)" size={110} />
          <div style={{ color: 'var(--text3)', fontSize: 12, marginTop: 8 }}>{score.unattempted || 0} unattempted</div>
        </div>
      </div>

      {/* Weak areas */}
      {weakAreas.length > 0 && (
        <div className="card fade-up-2" style={{ marginBottom: 24 }}>
          <div className="section-label">⚠️ Weak Areas Identified</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
            {weakAreas.map((a, i) => <span key={i} className="badge badge-medium">{a}</span>)}
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="tab-bar fade-up-2" style={{ marginBottom: 24 }}>
        {TABS.map((t) => <button key={t} className={`tab-btn ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)} style={{ textTransform: 'capitalize' }}>{t}</button>)}
      </div>

      {/* Summary tab */}
      {tab === 'summary' && (
        <div className="fade-in">
          <div className="grid-2">
            {aiFeedback.strengths?.length > 0 && (
              <div className="card">
                <div className="section-label">💪 Strengths</div>
                {aiFeedback.strengths.map((s, i) => (
                  <div key={i} style={{ display: 'flex', gap: 10, padding: '10px 0', borderBottom: i < aiFeedback.strengths.length - 1 ? '1px solid var(--border)' : 'none', color: 'var(--text2)', fontSize: 14 }}>
                    <span style={{ color: 'var(--accent3)' }}>✓</span>{s}
                  </div>
                ))}
              </div>
            )}
            {aiFeedback.improvements?.length > 0 && (
              <div className="card">
                <div className="section-label">📈 Areas to Improve</div>
                {aiFeedback.improvements.map((imp, i) => (
                  <div key={i} style={{ padding: '12px 0', borderBottom: i < aiFeedback.improvements.length - 1 ? '1px solid var(--border)' : 'none' }}>
                    <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--accent4)', marginBottom: 4 }}>⚠️ {imp.area || imp}</div>
                    {imp.issue && <div style={{ fontSize: 13, color: 'var(--text3)' }}>{imp.issue}</div>}
                    {imp.solution && <div style={{ fontSize: 13, color: 'var(--text2)', marginTop: 4 }}>→ {imp.solution}</div>}
                  </div>
                ))}
              </div>
            )}
          </div>
          {aiFeedback.nextSteps && (
            <div className="card" style={{ marginTop: 16, borderColor: 'rgba(108,99,255,0.3)' }}>
              <div className="section-label">🎯 Next Steps</div>
              <p style={{ color: 'var(--text2)', fontSize: 14, lineHeight: 1.7, marginTop: 8 }}>{aiFeedback.nextSteps}</p>
              {aiFeedback.recommendedDifficulty && (
                <div style={{ marginTop: 12 }}>Recommended difficulty: <DiffBadge difficulty={aiFeedback.recommendedDifficulty} /></div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Review tab */}
      {tab === 'review' && (
        <div className="fade-in">
          {questions.map((q, i) => (
            <div key={i} className="card" style={{ marginBottom: 14, borderColor: q.isCorrect ? 'rgba(67,233,123,0.3)' : q.userAnswer !== null && q.userAnswer !== undefined ? 'rgba(255,101,132,0.3)' : 'var(--border)' }}>
              <div style={{ display: 'flex', gap: 10, marginBottom: 10 }}>
                <span className={`badge ${q.isCorrect ? 'badge-success' : q.userAnswer !== null && q.userAnswer !== undefined ? 'badge-hard' : 'badge-medium'}`}>
                  {q.isCorrect ? '✓ Correct' : q.userAnswer !== null && q.userAnswer !== undefined ? '✗ Wrong' : '— Skipped'}
                </span>
                <span className="tag">📌 {q.topic}</span>
                <span style={{ marginLeft: 'auto', fontSize: 13, color: 'var(--text3)' }}>Q{i + 1}</span>
              </div>
              <p style={{ fontWeight: 600, fontSize: 14, marginBottom: 14 }}>{q.questionText}</p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {(q.options || []).map((opt, oi) => {
                  const isCorrect = oi === q.correctAnswer;
                  const isUser = oi === q.userAnswer;
                  let bg = 'var(--surface2)', border = 'var(--border)', color = 'var(--text2)';
                  if (isCorrect) { bg = 'rgba(67,233,123,0.1)'; border = 'var(--accent3)'; color = 'var(--accent3)'; }
                  else if (isUser && !isCorrect) { bg = 'rgba(255,101,132,0.1)'; border = 'var(--accent2)'; color = 'var(--accent2)'; }
                  return (
                    <div key={oi} style={{ padding: '10px 14px', borderRadius: 8, border: `1px solid ${border}`, background: bg, color, fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 11 }}>{LETTERS[oi]}.</span>
                      {opt}
                      {isCorrect && <span style={{ marginLeft: 'auto' }}>✓</span>}
                      {isUser && !isCorrect && <span style={{ marginLeft: 'auto' }}>✗</span>}
                    </div>
                  );
                })}
              </div>
              {q.explanation && (
                <div style={{ marginTop: 12, background: 'rgba(108,99,255,0.07)', borderRadius: 8, padding: '12px 14px', fontSize: 13, color: 'var(--text2)', lineHeight: 1.65 }}>
                  🤖 <strong style={{ color: 'var(--accent)' }}>Explanation:</strong> {q.explanation}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Feedback tab */}
      {tab === 'feedback' && (
        <div className="card fade-in">
          <div className="section-label">🤖 AI Performance Analysis</div>
          <p style={{ color: 'var(--text2)', lineHeight: 1.7, marginBottom: 20 }}>{aiFeedback.summary}</p>
          {aiFeedback.improvements?.map((imp, i) => (
            <div key={i} style={{ marginBottom: 16, padding: 16, background: 'var(--surface2)', borderRadius: 10, border: '1px solid var(--border)' }}>
              <div style={{ fontWeight: 700, color: 'var(--accent4)', marginBottom: 6 }}>⚠️ {imp.area || imp}</div>
              {imp.issue && <div style={{ color: 'var(--text2)', fontSize: 14, marginBottom: 4 }}><strong>Issue:</strong> {imp.issue}</div>}
              {imp.solution && <div style={{ color: 'var(--accent3)', fontSize: 14 }}><strong>Solution:</strong> {imp.solution}</div>}
            </div>
          ))}
        </div>
      )}

      {/* Study plan tab */}
      {tab === 'study plan' && (
        <div className="fade-in">
          {(aiFeedback.studyPlan || []).map((item, i) => (
            <div key={i} className="card" style={{ marginBottom: 14, display: 'flex', gap: 16 }}>
              <div style={{ background: 'rgba(108,99,255,0.15)', color: 'var(--accent)', fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, padding: '6px 12px', borderRadius: 8, flexShrink: 0, height: 'fit-content', marginTop: 2, whiteSpace: 'nowrap' }}>
                {item.day || `Step ${i + 1}`}
              </div>
              <div>
                <div style={{ color: 'var(--text)', fontSize: 14, lineHeight: 1.65, marginBottom: item.resources ? 8 : 0 }}>{item.task || item}</div>
                {item.resources && <div style={{ fontSize: 12, color: 'var(--accent)', fontWeight: 600 }}>📚 {item.resources}</div>}
              </div>
            </div>
          ))}
          <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
            <button className="btn btn-primary" onClick={() => navigate('/practice', { state: { company } })}>🎯 Practice Weak Areas</button>
            <button className="btn btn-ghost" onClick={() => navigate('/search')}>🗺️ View Roadmap</button>
          </div>
        </div>
      )}
    </div>
  );
};
