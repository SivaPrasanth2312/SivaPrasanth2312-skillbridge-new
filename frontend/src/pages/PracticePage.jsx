/**
 * Practice Page — Generate and practice questions with AI explanations
 */
import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { questionAPI } from '../services/api';
import { useToast } from '../context/ToastContext';
import { Spinner, AIThinking, DiffBadge } from '../components/common';

const TYPES = ['aptitude', 'coding', 'logical', 'mixed'];
const DIFFS = ['easy', 'medium', 'hard'];

export const PracticePage = () => {
  const location = useLocation();
  const navigate  = useNavigate();
  const toast     = useToast();

  const [company,    setCompany]    = useState(location.state?.company || '');
  const [type,       setType]       = useState('aptitude');
  const [difficulty, setDifficulty] = useState('medium');
  const [count,      setCount]      = useState(5);
  const [questions,  setQuestions]  = useState([]);
  const [loading,    setLoading]    = useState(false);
  const [currentQ,   setCurrentQ]   = useState(0);
  const [selected,   setSelected]   = useState(null);
  const [revealed,   setRevealed]   = useState(false);
  const [score,      setScore]      = useState({ correct: 0, total: 0 });
  const [phase,      setPhase]      = useState('config'); // config | practice | done

  const generate = async () => {
    if (!company.trim()) return toast.error('Please enter a company name');
    setLoading(true);
    try {
      const res = await questionAPI.generate({ company: company.trim(), type, difficulty, count });
      setQuestions(res.questions);
      setCurrentQ(0); setSelected(null); setRevealed(false);
      setScore({ correct: 0, total: 0 });
      setPhase('practice');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (idx) => { if (!revealed) setSelected(idx); };

  const handleCheck = () => {
    if (selected === null) return;
    setRevealed(true);
    const q = questions[currentQ];
    if (selected === q.correctAnswer) {
      setScore((s) => ({ correct: s.correct + 1, total: s.total + 1 }));
    } else {
      setScore((s) => ({ ...s, total: s.total + 1 }));
    }
  };

  const handleNext = () => {
    if (currentQ + 1 >= questions.length) {
      setPhase('done');
    } else {
      setCurrentQ((q) => q + 1);
      setSelected(null);
      setRevealed(false);
    }
  };

  const q = questions[currentQ];
  const letters = ['A', 'B', 'C', 'D'];

  /* Config screen */
  if (phase === 'config') return (
    <div className="page-wrap" style={{ maxWidth: 620 }}>
      <button className="btn btn-ghost btn-sm" style={{ marginBottom: 24 }} onClick={() => navigate(-1)}>← Back</button>
      <h1 className="hero-title fade-up" style={{ marginBottom: 8 }}>Practice Mode 🎯</h1>
      <p style={{ color: 'var(--text2)', marginBottom: 32 }}>Learn at your own pace with AI explanations</p>

      <div className="card fade-up-1">
        <div className="form-group">
          <label className="label">Company</label>
          <input className="input" placeholder="e.g. Amazon, TCS, Google" value={company} onChange={(e) => setCompany(e.target.value)} />
        </div>

        <div className="form-group">
          <label className="label">Question Type</label>
          <div className="tab-bar">
            {TYPES.map((t) => <button key={t} className={`tab-btn ${type === t ? 'active' : ''}`} onClick={() => setType(t)} style={{ textTransform: 'capitalize' }}>{t}</button>)}
          </div>
        </div>

        <div className="form-group">
          <label className="label">Difficulty</label>
          <div className="tab-bar">
            {DIFFS.map((d) => <button key={d} className={`tab-btn ${difficulty === d ? 'active' : ''}`} onClick={() => setDifficulty(d)} style={{ textTransform: 'capitalize' }}>{d}</button>)}
          </div>
        </div>

        <div className="form-group">
          <label className="label">Number of Questions: <strong style={{ color: 'var(--text)' }}>{count}</strong></label>
          <input type="range" min={3} max={15} value={count} onChange={(e) => setCount(+e.target.value)} style={{ width: '100%', accentColor: 'var(--accent)' }} />
        </div>

        <button className="btn btn-primary" style={{ width: '100%' }} onClick={generate} disabled={loading}>
          {loading ? <><Spinner size={16} /> Generating questions…</> : '🚀 Start Practice'}
        </button>
      </div>

      {loading && (
        <div className="card fade-in" style={{ marginTop: 16, textAlign: 'center', padding: 32 }}>
          <AIThinking label="AI is generating personalised questions…" />
        </div>
      )}
    </div>
  );

  /* Done screen */
  if (phase === 'done') return (
    <div className="page-wrap" style={{ maxWidth: 560, textAlign: 'center' }}>
      <div className="card fade-up" style={{ padding: 48 }}>
        <div style={{ fontSize: 56, marginBottom: 16 }}>{score.correct / score.total >= 0.7 ? '🎉' : '📈'}</div>
        <h2 style={{ fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: 28, marginBottom: 8 }}>Practice Complete!</h2>
        <div style={{ fontFamily: 'var(--font-head)', fontSize: 52, fontWeight: 800, color: score.correct / score.total >= 0.7 ? 'var(--accent3)' : 'var(--accent4)', margin: '16px 0' }}>
          {Math.round(score.correct / score.total * 100)}%
        </div>
        <p style={{ color: 'var(--text2)', marginBottom: 32 }}>You got {score.correct} out of {score.total} correct</p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button className="btn btn-primary" onClick={() => { setPhase('config'); setQuestions([]); }}>Practice More</button>
          <button className="btn btn-ghost" onClick={() => navigate('/test', { state: { company } })}>Take Mock Test ⚡</button>
        </div>
      </div>
    </div>
  );

  /* Practice screen */
  return (
    <div className="page-wrap" style={{ maxWidth: 760 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <div style={{ color: 'var(--text3)', fontSize: 13 }}>Question {currentQ + 1} of {questions.length}</div>
          <div style={{ fontFamily: 'var(--font-head)', fontSize: 20, fontWeight: 700 }}>Practice Mode — {company}</div>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <div style={{ fontFamily: 'var(--font-head)', fontWeight: 700, fontSize: 16, color: 'var(--accent3)' }}>
            {score.correct}/{score.total}
          </div>
          <DiffBadge difficulty={difficulty} />
          <button className="btn btn-ghost btn-sm" onClick={() => setPhase('config')}>✕ Exit</button>
        </div>
      </div>

      {/* Progress */}
      <div className="progress-bar" style={{ height: 4, marginBottom: 24 }}>
        <div className="progress-fill" style={{ width: `${((currentQ) / questions.length) * 100}%` }} />
      </div>

      {q && (
        <div className="card fade-in">
          <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
            <span className="badge badge-accent">{q.type || 'mcq'}</span>
            <span className="tag">📌 {q.topic}</span>
          </div>

          <p style={{ fontFamily: 'var(--font-head)', fontSize: 18, fontWeight: 600, lineHeight: 1.6, marginBottom: 28 }}>
            {q.questionText}
          </p>

          {(q.options || []).map((opt, i) => {
            let cls = 'mcq-option';
            if (revealed) {
              if (i === q.correctAnswer) cls += ' correct';
              else if (i === selected)   cls += ' wrong';
              else cls += ' disabled';
            } else if (i === selected) {
              cls += ' selected';
            }
            return (
              <button key={i} className={cls} onClick={() => handleSelect(i)}>
                <span className="opt-letter">{letters[i]}</span>
                {opt}
              </button>
            );
          })}

          {/* Explanation */}
          {revealed && (
            <div className="fade-in" style={{ marginTop: 16, background: 'rgba(108,99,255,0.07)', border: '1px solid rgba(108,99,255,0.2)', borderRadius: 'var(--radius-sm)', padding: 18 }}>
              <div style={{ display: 'flex', gap: 10 }}>
                <span style={{ fontSize: 20 }}>🤖</span>
                <div>
                  <div style={{ fontWeight: 600, color: 'var(--accent)', marginBottom: 6 }}>AI Explanation</div>
                  <div style={{ color: 'var(--text2)', fontSize: 14, lineHeight: 1.7 }}>{q.explanation}</div>
                </div>
              </div>
            </div>
          )}

          <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
            {!revealed
              ? <button className="btn btn-primary" onClick={handleCheck} disabled={selected === null}>Check Answer</button>
              : <button className="btn btn-primary" onClick={handleNext}>{currentQ + 1 < questions.length ? 'Next →' : 'See Results'}</button>
            }
            {!revealed && <button className="btn btn-ghost" onClick={handleNext}>Skip</button>}
          </div>
        </div>
      )}
    </div>
  );
};
