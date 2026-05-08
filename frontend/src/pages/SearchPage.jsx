/**
 * Search Page — Company search + AI Roadmap display
 */
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { roadmapAPI } from '../services/api';
import { useToast } from '../context/ToastContext';
import { Spinner, AIThinking, DiffBadge } from '../components/common';

const POPULAR = [
  { name: 'TCS',        icon: '🔵', type: 'Service' },
  { name: 'Infosys',    icon: '🟣', type: 'Service' },
  { name: 'Wipro',      icon: '⚫', type: 'Service' },
  { name: 'Amazon',     icon: '🟠', type: 'Product' },
  { name: 'Google',     icon: '🔴', type: 'Product' },
  { name: 'Microsoft',  icon: '🔷', type: 'Product' },
  { name: 'Accenture',  icon: '🟤', type: 'Consulting' },
  { name: 'Cognizant',  icon: '🟡', type: 'Service' },
  { name: 'Zoho',       icon: '🟢', type: 'Product' },
  { name: 'Flipkart',   icon: '🔶', type: 'Product' },
  { name: 'HCL',        icon: '🔵', type: 'Service' },
  { name: 'Capgemini',  icon: '🟣', type: 'Consulting' },
];

const TABS = ['Overview', 'Aptitude', 'Coding', 'CS Fundamentals', 'Study Plan', 'Tips'];

export const SearchPage = () => {
  const [query,    setQuery]    = useState('');
  const [roadmap,  setRoadmap]  = useState(null);
  const [loading,  setLoading]  = useState(false);
  const [activeTab, setActiveTab] = useState('Overview');
  const toast = useToast();
  const navigate = useNavigate();

  const search = async (company) => {
    const name = company || query.trim();
    if (!name) return;
    setQuery(name);
    setLoading(true);
    setRoadmap(null);
    try {
      const res = await roadmapAPI.generate(name);
      setRoadmap(res.roadmap);
      setActiveTab('Overview');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-wrap">
      {/* Header */}
      <div className="fade-up" style={{ textAlign: 'center', marginBottom: 40 }}>
        <div className="section-label">AI-Powered</div>
        <h1 className="hero-title" style={{ marginBottom: 12 }}>
          Find Your <span className="gradient-text">Prep Roadmap</span>
        </h1>
        <p style={{ color: 'var(--text2)', fontSize: 16 }}>
          Search any company to get an AI-generated preparation roadmap
        </p>
      </div>

      {/* Search Bar */}
      <div className="search-wrap fade-up-1" style={{ marginBottom: 28 }}>
        <input
          className="search-input"
          placeholder="Search company (e.g. Amazon, TCS, Google)…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && search()}
        />
        <button className="search-btn" onClick={() => search()} disabled={loading}>
          {loading
            ? <div style={{ width: 20, height: 20, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
            : <svg width="20" height="20" fill="none" stroke="#fff" strokeWidth="2.5" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
          }
        </button>
      </div>

      {/* Popular companies */}
      {!roadmap && !loading && (
        <div className="fade-up-2">
          <div className="section-label" style={{ textAlign: 'center', marginBottom: 16 }}>Popular Companies</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
            {POPULAR.map((c) => (
              <button
                key={c.name}
                onClick={() => search(c.name)}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 8,
                  padding: '10px 20px', borderRadius: 999,
                  border: '1px solid var(--border2)', background: 'var(--surface2)',
                  color: 'var(--text2)', cursor: 'pointer', fontSize: 13, fontWeight: 500,
                  transition: 'all 0.2s',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.color = 'var(--text)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border2)'; e.currentTarget.style.color = 'var(--text2)'; }}
              >
                {c.icon} {c.name}
                <span className="badge badge-accent" style={{ fontSize: 10 }}>{c.type}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="card fade-in" style={{ textAlign: 'center', padding: 60 }}>
          <Spinner size={44} />
          <AIThinking label={`Generating ${query} roadmap with AI…`} />
          <p style={{ color: 'var(--text3)', fontSize: 13 }}>This may take 15–30 seconds</p>
        </div>
      )}

      {/* Roadmap */}
      {roadmap && !loading && <RoadmapDisplay roadmap={roadmap} activeTab={activeTab} setActiveTab={setActiveTab} navigate={navigate} />}
    </div>
  );
};

/* ── Roadmap Display ──────────────────────────────────────── */
const RoadmapDisplay = ({ roadmap, activeTab, setActiveTab, navigate }) => {
  const diff = (roadmap.difficulty || 'Medium').toLowerCase();

  return (
    <div className="fade-in">
      {/* Top bar */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <div style={{ display: 'flex', gap: 10, marginBottom: 10 }}>
              <DiffBadge difficulty={diff} />
              <span className="badge badge-accent">{roadmap.companyType || roadmap.type || 'Tech'}</span>
              {roadmap.ctcRange && <span className="badge badge-success">💰 {roadmap.ctcRange}</span>}
            </div>
            <h2 style={{ fontFamily: 'var(--font-head)', fontSize: 28, fontWeight: 800, marginBottom: 8 }}>
              {roadmap.company} Roadmap
            </h2>
            <p style={{ color: 'var(--text2)', fontSize: 14, maxWidth: 600, lineHeight: 1.65 }}>{roadmap.overview}</p>
            {roadmap.estimatedPrepTime && (
              <p style={{ marginTop: 8, color: 'var(--accent)', fontSize: 13, fontWeight: 600 }}>
                ⏱ Estimated Prep Time: {roadmap.estimatedPrepTime}
              </p>
            )}
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button className="btn btn-primary" onClick={() => navigate('/test', { state: { company: roadmap.company } })}>
              ⚡ Mock Test
            </button>
            <button className="btn btn-ghost" onClick={() => navigate('/practice', { state: { company: roadmap.company } })}>
              🎯 Practice
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tab-bar" style={{ marginBottom: 24 }}>
        {TABS.map((t) => (
          <button key={t} className={`tab-btn ${activeTab === t ? 'active' : ''}`} onClick={() => setActiveTab(t)}>{t}</button>
        ))}
      </div>

      {/* Tab content */}
      {activeTab === 'Overview' && <OverviewTab roadmap={roadmap} />}
      {activeTab === 'Aptitude' && <TopicsTab topics={roadmap.aptitudeTopics} label="Aptitude Topics" color="var(--accent4)" />}
      {activeTab === 'Coding' && <TopicsTab topics={roadmap.codingTopics} label="Coding Topics" color="var(--accent2)" />}
      {activeTab === 'CS Fundamentals' && <TopicsTab topics={roadmap.csTopics} label="CS Fundamentals" color="var(--accent3)" />}
      {activeTab === 'Study Plan' && <StudyPlanTab plan={roadmap.preparationPlan} />}
      {activeTab === 'Tips' && <TipsTab tips={roadmap.tips} resources={roadmap.resources} />}
    </div>
  );
};

const impColor = { High: 'var(--accent2)', Medium: 'var(--accent4)', Low: 'var(--accent3)' };

const OverviewTab = ({ roadmap }) => (
  <div>
    <div className="section-label">Selection Rounds</div>
    {(roadmap.selectionProcess || []).map((round, i) => (
      <div key={i} className="card" style={{ marginBottom: 14, display: 'flex', gap: 20 }}>
        <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'linear-gradient(135deg,var(--accent),#9c88ff)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-head)', fontWeight: 700, fontSize: 16, color: '#fff', flexShrink: 0 }}>{round.round || i + 1}</div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
            <span style={{ fontFamily: 'var(--font-head)', fontWeight: 700, fontSize: 16 }}>{round.name}</span>
            {round.duration && <span className="tag">⏱ {round.duration}</span>}
            {round.type && <span className="badge badge-accent">{round.type}</span>}
          </div>
          <p style={{ color: 'var(--text2)', fontSize: 14, marginBottom: 8 }}>{round.description}</p>
          {round.tips && round.tips.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {round.tips.map((tip, j) => <span key={j} className="tag">✓ {tip}</span>)}
            </div>
          )}
        </div>
      </div>
    ))}
  </div>
);

const TopicsTab = ({ topics = [], label, color }) => (
  <div>
    <div className="section-label">{label}</div>
    <div className="grid-3">
      {topics.map((t, i) => (
        <div key={i} className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
            <span style={{ fontFamily: 'var(--font-head)', fontWeight: 700, fontSize: 15 }}>{t.topic}</span>
            {t.importance && (
              <span style={{ fontSize: 11, fontWeight: 700, color: impColor[t.importance] || color, background: `${impColor[t.importance] || color}18`, padding: '2px 8px', borderRadius: 999 }}>
                {t.importance}
              </span>
            )}
          </div>
          {t.subtopics && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
              {t.subtopics.map((s, j) => <span key={j} className="tag" style={{ fontSize: 11 }}>{s}</span>)}
            </div>
          )}
        </div>
      ))}
    </div>
  </div>
);

const StudyPlanTab = ({ plan = [] }) => (
  <div>
    <div className="section-label">Preparation Plan</div>
    {plan.map((p, i) => (
      <div key={i} className="card" style={{ marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
          <span style={{ background: 'rgba(108,99,255,0.15)', color: 'var(--accent)', fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, padding: '4px 10px', borderRadius: 6 }}>{p.week}</span>
          <span style={{ fontFamily: 'var(--font-head)', fontWeight: 700, fontSize: 15 }}>{p.focus}</span>
        </div>
        <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 6 }}>
          {(p.tasks || []).map((task, j) => (
            <li key={j} style={{ display: 'flex', gap: 10, color: 'var(--text2)', fontSize: 14 }}>
              <span style={{ color: 'var(--accent3)', flexShrink: 0 }}>→</span>{task}
            </li>
          ))}
        </ul>
      </div>
    ))}
  </div>
);

const TipsTab = ({ tips = [], resources = [] }) => (
  <div>
    <div className="section-label">Expert Tips</div>
    <div className="card" style={{ marginBottom: 20 }}>
      {tips.map((tip, i) => (
        <div key={i} style={{ display: 'flex', gap: 14, padding: '14px 0', borderBottom: i < tips.length - 1 ? '1px solid var(--border)' : 'none' }}>
          <div style={{ width: 28, height: 28, borderRadius: 8, background: 'rgba(108,99,255,0.15)', color: 'var(--accent)', fontFamily: 'var(--font-head)', fontWeight: 700, fontSize: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>#{i + 1}</div>
          <div style={{ color: 'var(--text2)', fontSize: 14, lineHeight: 1.65 }}>{tip}</div>
        </div>
      ))}
    </div>
    {resources && resources.length > 0 && (
      <>
        <div className="section-label">Recommended Resources</div>
        <div className="card">
          {resources.map((r, i) => (
            <div key={i} style={{ padding: '10px 0', borderBottom: i < resources.length - 1 ? '1px solid var(--border)' : 'none', color: 'var(--text2)', fontSize: 14 }}>
              📚 {r}
            </div>
          ))}
        </div>
      </>
    )}
  </div>
);
