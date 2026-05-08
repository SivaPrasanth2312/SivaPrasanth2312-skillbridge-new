/**
 * Test Page — Timed mock test with auto-submit
 */
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { questionAPI, testAPI } from '../services/api';
import { useToast } from '../context/ToastContext';
import { Spinner, AIThinking, TimerRing, DiffBadge } from '../components/common';

const DIFFS = ['easy', 'medium', 'hard'];
const LETTERS = ['A', 'B', 'C', 'D'];

export const TestPage = () => {
  const location = useLocation();
  const navigate  = useNavigate();
  const toast     = useToast();

  // Config state
  const [company,    setCompany]    = useState(location.state?.company || '');
  const [difficulty, setDifficulty] = useState('medium');
  const [aptCount,   setAptCount]   = useState(7);
  const [codCount,   setCodCount]   = useState(3);
  const [timeMins,   setTimeMins]   = useState(30);

  // Test state
  const [phase,     setPhase]     = useState('config'); // config|loading|test|submitting
  const [testId,    setTestId]    = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers,   setAnswers]   = useState({});    // { [qIndex]: selectedOption }
  const [currentQ,  setCurrentQ]  = useState(0);
  const [timeLeft,  setTimeLeft]  = useState(0);
  const [startTime, setStartTime] = useState(null);

  const timerRef = useRef(null);

  // ── Submit handler ──────────────────────────────────────────
  const handleSubmit = useCallback(async (auto = false) => {
    if (timerRef.current) clearInterval(timerRef.current);
    setPhase('submitting');
    try {
      const timeTaken = startTime ? Math.floor((Date.now() - startTime) / 1000) : timeMins * 60;
      const res = await testAPI.submit(testId, {
        answers,
        autoSubmitted: auto,
        timeTakenSeconds: timeTaken,
      });
      toast.success(auto ? '⏰ Time up! Test submitted.' : '✅ Test submitted!');
      navigate('/result/' + testId, { state: res });
    } catch (err) {
      toast.error(err.message);
      setPhase('test');
    }
  }, [testId, answers, startTime, timeMins, navigate, toast]);

  // ── Timer ───────────────────────────────────────────────────
  useEffect(() => {
    if (phase !== 'test') return;
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current);
          handleSubmit(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [phase, handleSubmit]);

  // ── Start test ──────────────────────────────────────────────
  const startTest = async () => {
    if (!company.trim()) return toast.error('Company name required');
    setPhase('loading');
    try {
      // Generate questions via Gemini
      const [aptRes, codRes] = await Promise.all([
        questionAPI.generate({ company: company.trim(), type: 'aptitude', difficulty, count: aptCount }),
        questionAPI.generate({ company: company.trim(), type: 'coding', difficulty, count: codCount }),
      ]);
      const allQ = [...(aptRes.questions || []), ...(codRes.questions || [])];

      // Start test session in backend
      const startRes = await testAPI.start({
        company: company.trim(),
        difficulty,
        timeLimitMinutes: timeMins,
        questions: allQ,
      });

      setTestId(startRes.testId);
      setQuestions(allQ);
      setAnswers({});
      setCurrentQ(0);
      setTimeLeft(timeMins * 60);
      setStartTime(Date.now());
      setPhase('test');
    } catch (err) {
      toast.error(err.message);
      setPhase('config');
    }
  };

  const q = questions[currentQ];
  const totalQ = questions.length;
  const answered = Object.keys(answers).length;

  /* ── Config screen ────────────────────────────────────────── */
  if (phase === 'config') return (
    <div className="page-wrap" style={{ maxWidth: 640 }}>
      <button className="btn btn-ghost btn-sm" style={{ marginBottom: 24 }} onClick={() => navigate(-1)}>← Back</button>
      <h1 className="hero-title fade-up" style={{ marginBottom: 8 }}>Mock Test ⚡</h1>
      <p style={{ color: 'var(--text2)', marginBottom: 32 }}>Timed simulation of the real placement test</p>

      <div className="card fade-up-1">
        <div className="form-group">
          <label className="label">Target Company</label>
          <input className="input" placeholder="e.g. Amazon, TCS, Infosys" value={company} onChange={(e) => setCompany(e.target.value)} />
        </div>

        <div className="form-group">
          <label className="label">Difficulty</label>
          <div className="tab-bar">
            {DIFFS.map((d) => <button key={d} className={`tab-btn ${difficulty === d ? 'active' : ''}`} onClick={() => setDifficulty(d)} style={{ textTransform: 'capitalize' }}>{d}</button>)}
          </div>
        </div>

        <div className="grid-2" style={{ gap: 16, marginBottom: 18 }}>
          <div>
            <label className="label">Aptitude Qs: <strong style={{ color: 'var(--text)' }}>{aptCount}</strong></label>
            <input type="range" min={3} max={15} value={aptCount} onChange={(e) => setAptCount(+e.target.value)} style={{ width: '100%', accentColor: 'var(--accent4)' }} />
          </div>
          <div>
            <label className="label">Coding Qs: <strong style={{ color: 'var(--text)' }}>{codCount}</strong></label>
            <input type="range" min={1} max={8}  value={codCount} onChange={(e) => setCodCount(+e.target.value)} style={{ width: '100%', accentColor: 'var(--accent2)' }} />
          </div>
        </div>

        <div className="form-group">
          <label className="label">Time Limit: <strong style={{ color: 'var(--text)' }}>{timeMins} min</strong></label>
          <input type="range" min={10} max={90} step={5} value={timeMins} onChange={(e) => setTimeMins(+e.target.value)} style={{ width: '100%', accentColor: 'var(--accent)' }} />
        </div>

        {/* Summary */}
        <div style={{ display: 'flex', gap: 24, justifyContent: 'center', background: 'var(--surface2)', borderRadius: 'var(--radius-sm)', padding: 16, marginBottom: 24 }}>
          {[
            [`${aptCount + codCount}`, 'Total Questions'],
            [`${timeMins} min`, 'Duration'],
            [difficulty, 'Level'],
          ].map(([v, l]) => (
            <div key={l} style={{ textAlign: 'center' }}>
              <div style={{ fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: 20, textTransform: 'capitalize' }}>{v}</div>
              <div style={{ fontSize: 11, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: 1, marginTop: 2 }}>{l}</div>
            </div>
          ))}
        </div>

        <button className="btn btn-primary" style={{ width: '100%', fontSize: 16, padding: '14px' }} onClick={startTest}>
          ⚡ Start Mock Test
        </button>
      </div>
    </div>
  );

  /* ── Loading screen ───────────────────────────────────────── */
  if (phase === 'loading') return (
    <div className="page-wrap" style={{ textAlign: 'center', maxWidth: 500 }}>
      <div className="card" style={{ padding: 60 }}>
        <Spinner size={52} />
        <AIThinking label={`AI is building your ${company} test…`} />
        <p style={{ color: 'var(--text3)', fontSize: 13, marginTop: 8 }}>Generating {aptCount + codCount} questions…</p>
      </div>
    </div>
  );

  /* ── Submitting screen ────────────────────────────────────── */
  if (phase === 'submitting') return (
    <div className="page-wrap" style={{ textAlign: 'center', maxWidth: 500 }}>
      <div className="card" style={{ padding: 60 }}>
        <Spinner size={52} />
        <AIThinking label="Evaluating your test and generating AI feedback…" />
      </div>
    </div>
  );

  /* ── Active test ──────────────────────────────────────────── */
  return (
    <div className="page-wrap" style={{ maxWidth: 860 }}>
      {/* Test header */}
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <TimerRing total={timeMins * 60} remaining={timeLeft} />
          <div>
            <div style={{ fontFamily: 'var(--font-head)', fontWeight: 700, fontSize: 17 }}>{company} Mock Test</div>
            <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 2 }}>
              {answered}/{totalQ} answered · <DiffBadge difficulty={difficulty} />
            </div>
          </div>
        </div>
        <button
          className="btn btn-danger btn-sm"
          onClick={() => { if (window.confirm('Submit test now?')) handleSubmit(false); }}
        >
          Submit Test
        </button>
      </div>

      {/* Question nav dots */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 24 }}>
        {questions.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrentQ(i)}
            style={{
              width: 36, height: 36, borderRadius: 8, border: '1px solid', cursor: 'pointer',
              fontFamily: 'var(--font-mono)', fontWeight: 600, fontSize: 12, transition: 'all 0.15s',
              background: i === currentQ ? 'var(--accent)' : answers[i] !== undefined ? 'rgba(67,233,123,0.15)' : 'var(--surface2)',
              borderColor: i === currentQ ? 'var(--accent)' : answers[i] !== undefined ? 'var(--accent3)' : 'var(--border2)',
              color: i === currentQ ? '#fff' : answers[i] !== undefined ? 'var(--accent3)' : 'var(--text2)',
            }}
          >{i + 1}</button>
        ))}
      </div>

      {/* Question card */}
      {q && (
        <div className="card fade-in">
          <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
            <span className="badge badge-accent">{q.type || 'mcq'}</span>
            <span className="tag">📌 {q.topic}</span>
            <span style={{ marginLeft: 'auto', fontFamily: 'var(--font-head)', fontWeight: 600, color: 'var(--text3)', fontSize: 14 }}>
              {currentQ + 1} / {totalQ}
            </span>
          </div>

          <p style={{ fontFamily: 'var(--font-head)', fontSize: 18, fontWeight: 600, lineHeight: 1.6, marginBottom: 28 }}>
            {q.questionText}
          </p>

          {(q.options || []).map((opt, i) => (
            <button
              key={i}
              className={`mcq-option ${answers[currentQ] === i ? 'selected' : ''}`}
              onClick={() => setAnswers((a) => ({ ...a, [currentQ]: i }))}
            >
              <span className="opt-letter">{LETTERS[i]}</span>
              {opt}
            </button>
          ))}

          <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
            <button className="btn btn-ghost" onClick={() => setCurrentQ((q) => Math.max(0, q - 1))} disabled={currentQ === 0}>← Prev</button>
            <button className="btn btn-primary" onClick={() => setCurrentQ((q) => Math.min(totalQ - 1, q + 1))} disabled={currentQ === totalQ - 1}>Next →</button>
            {answers[currentQ] !== undefined && (
              <button className="btn btn-ghost btn-sm" onClick={() => setAnswers((a) => { const n = { ...a }; delete n[currentQ]; return n; })} style={{ marginLeft: 'auto' }}>
                Clear
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
