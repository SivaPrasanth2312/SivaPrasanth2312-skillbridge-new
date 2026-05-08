/**
 * Login & Register pages
 */
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Spinner } from '../components/common';

const AuthPage = ({ mode }) => {
  const isLogin = mode === 'login';
  const { login, register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm]       = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  const handle = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.email || !form.password) return setError('Email and password are required.');
    if (!isLogin && !form.name) return setError('Name is required.');
    setLoading(true);
    try {
      if (isLogin) await login({ email: form.email, password: form.password });
      else         await register({ name: form.name, email: form.email, password: form.password });
      toast.success(`Welcome${!isLogin ? ', ' + form.name : ''}! 🎉`);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, position: 'relative' }}>
      {/* background orbs */}
      <div style={{ position: 'fixed', top: '20%', left: '10%', width: 400, height: 400, borderRadius: '50%', background: 'rgba(108,99,255,0.07)', filter: 'blur(100px)', pointerEvents: 'none' }} />
      <div style={{ position: 'fixed', bottom: '15%', right: '8%',  width: 300, height: 300, borderRadius: '50%', background: 'rgba(255,101,132,0.05)', filter: 'blur(80px)', pointerEvents: 'none' }} />

      <div style={{ width: '100%', maxWidth: 420 }} className="fade-up">
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{ fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: 30, marginBottom: 6 }}>
            Skill<span style={{ background: 'linear-gradient(135deg,var(--accent),var(--accent2))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Bridge</span>
          </div>
          <div style={{ color: 'var(--text2)', fontSize: 14 }}>AI-Powered Placement Preparation</div>
        </div>

        <div className="card" style={{ padding: 36 }}>
          <h2 style={{ fontFamily: 'var(--font-head)', fontSize: 22, marginBottom: 8 }}>
            {isLogin ? 'Welcome back' : 'Create account'}
          </h2>
          <p style={{ color: 'var(--text2)', fontSize: 13, marginBottom: 28 }}>
            {isLogin ? 'Sign in to continue your prep journey' : 'Join thousands of students preparing smarter'}
          </p>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={submit}>
            {!isLogin && (
              <div className="form-group">
                <label className="label">Full Name</label>
                <input className="input" name="name" placeholder="John Doe" value={form.name} onChange={handle} />
              </div>
            )}
            <div className="form-group">
              <label className="label">Email</label>
              <input className="input" name="email" type="email" placeholder="you@example.com" value={form.email} onChange={handle} />
            </div>
            <div className="form-group" style={{ marginBottom: 28 }}>
              <label className="label">Password</label>
              <input className="input" name="password" type="password" placeholder={isLogin ? '••••••••' : 'At least 6 characters'} value={form.password} onChange={handle} />
            </div>

            <button className="btn btn-primary" style={{ width: '100%' }} disabled={loading} type="submit">
              {loading ? <><Spinner size={16} />{isLogin ? 'Signing in…' : 'Creating account…'}</> : (isLogin ? 'Sign In' : 'Create Account')}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 24, fontSize: 13, color: 'var(--text2)' }}>
            {isLogin ? "Don't have an account? " : 'Already have an account? '}
            <Link to={isLogin ? '/register' : '/login'} style={{ fontWeight: 600 }}>
              {isLogin ? 'Sign up free' : 'Sign in'}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export const LoginPage    = () => <AuthPage mode="login" />;
export const RegisterPage = () => <AuthPage mode="register" />;
