
/**
 * Daily Challenge Page
 */
import React, { useState, useEffect } from 'react';
import { questionAPI } from '../services/api';
import { useToast } from '../context/ToastContext';
import { PageLoader } from '../components/common';

const LETTERS = ['A', 'B', 'C', 'D'];

export const DailyChallengePage = () => {
  const toast = useToast();
  const [data,     setData]     = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [selected, setSelected] = useState(null);
  const [result,   setResult]   = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    questionAPI.getDailyChallenge()
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const submit = async () => {
    if (selected === null) return;
    setSubmitting(true);
    try {
      const res = await questionAPI.submitDailyChallenge(selected);
      setResult(res);
      toast[res.isCorrect ? 'success' : 'error'](res.message);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <PageLoader message="Loading today's challenge…" />;

  const q = data?.question;
  const answered = data?.alreadyAttempted || result;
  const stats = data?.stats;

  return (
    <div className="page-wrap" style={{ maxWidth: 700 }}>
      <div className="fade-up" style={{ textAlign: 'center', marginBottom: 32 }}>
        <div className="section-label">📅 {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</div>
        <h1 className="hero-title">Daily Challenge</h1>
        <p style={{ color: 'var(--text2)', marginTop: 8 }}>A fresh question every day. +10 points for correct answers!</p>
      </div>

      {stats && (
        <div style={{ display: 'flex', gap: 20, justifyContent: 'center', marginBottom: 24 }}>
          {[
            [`${stats.totalAttempts}`, 'Attempts'],
            [`${stats.successRate}%`, 'Success Rate'],
          ].map(([v, l]) => (
            <div key={l} className="card" style={{ textAlign: 'center', padding: '14px 28px' }}>
              <div style={{ fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: 22, color: 'var(--accent)' }}>{v}</div>
              <div style={{ fontSize: 11, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: 1 }}>{l}</div>
            </div>
          ))}
        </div>
      )}

      {q && (
        <div className="card fade-up-1">
          <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
            <span className="badge badge-medium">📌 {q.topic}</span>
            <span className="badge badge-accent">{q.difficulty}</span>
          </div>

          <p style={{ fontFamily: 'var(--font-head)', fontSize: 20, fontWeight: 600, lineHeight: 1.6, marginBottom: 28 }}>
            {q.questionText}
          </p>

          {(q.options || []).map((opt, i) => {
            let cls = 'mcq-option';
            if (answered || result) {
              const correct = result?.correctAnswer ?? q.correctAnswer;
              if (i === correct) cls += ' correct';
              else if (i === selected) cls += ' wrong';
              else cls += ' disabled';
            } else if (i === selected) {
              cls += ' selected';
            }
            return (
              <button key={i} className={cls} onClick={() => { if (!answered && !result) setSelected(i); }}>
                <span className="opt-letter">{LETTERS[i]}</span>
                {opt}
              </button>
            );
          })}

          {(result || (answered && q.explanation)) && (
            <div className="fade-in" style={{ marginTop: 16, background: 'rgba(108,99,255,0.07)', border: '1px solid rgba(108,99,255,0.2)', borderRadius: 'var(--radius-sm)', padding: 18 }}>
              <div style={{ fontWeight: 600, color: result?.isCorrect ? 'var(--accent3)' : 'var(--accent2)', marginBottom: 8, fontSize: 16 }}>
                {result ? (result.isCorrect ? '🎉 Correct! +10 points' : '❌ Incorrect') : '✓ Already answered'}
              </div>
              <div style={{ color: 'var(--text2)', fontSize: 14, lineHeight: 1.7 }}>
                🤖 {result?.explanation || q.explanation}
              </div>
            </div>
          )}

          {!answered && !result && (
            <button className="btn btn-primary" style={{ marginTop: 24, width: '100%' }} onClick={submit} disabled={selected === null || submitting}>
              {submitting ? 'Submitting…' : 'Submit Answer'}
            </button>
          )}

          {answered && !result && (
            <div className="alert alert-info" style={{ marginTop: 16 }}>You already answered today's challenge. Come back tomorrow! 🌅</div>
          )}
        </div>
      )}
    </div>
  );
};
