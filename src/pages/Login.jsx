import { useState } from 'react';
import { Mail, Lock, Eye, EyeOff, LogIn, AlertCircle, CheckCircle2 } from 'lucide-react';
import Logo from '../components/Logo.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { validEmail } from '../utils/helpers.js';

export default function Login({ navigate, notice, clearNotice }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    clearNotice();
    setFormError('');
    const errs = {};
    if (!validEmail(email.trim())) errs.email = 'Enter a valid email address.';
    if (!password) errs.password = 'Password is required.';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    const res = await login(email, password);
    setBusy(false);
    if (!res.ok) setFormError(res.error);
    else navigate('overview');
  };

  return (
    <div className="auth-page">
      <div className="auth-hero">
        <Logo size="lg" />
        <h1>Track your skills. Collect your certificates. Find your study crew.</h1>
        <p>SkillSphere is your personal orbit for growth - everything saved right here in your browser.</p>
        <ul className="hero-points">
          <li>Skills with progress tracking</li>
          <li>Certificates stored with real file uploads</li>
          <li>Study buddy matching by shared interests</li>
        </ul>
      </div>

      <form className="card auth-card" onSubmit={submit} noValidate>
        <h2>Welcome back</h2>
        <p className="muted-card">Sign in to continue your learning journey.</p>

        {notice && <div className="alert success" role="status"><CheckCircle2 size={18} /> {notice}</div>}
        {formError && <div className="alert error" role="alert"><AlertCircle size={18} /> {formError}</div>}

        <div className="field">
          <label htmlFor="email">Email address</label>
          <div className="input-wrap">
            <Mail size={17} />
            <input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@college.edu" aria-invalid={!!errors.email} />
          </div>
          {errors.email && <span className="error-text">{errors.email}</span>}
        </div>

        <div className="field">
          <label htmlFor="password">Password</label>
          <div className="input-wrap">
            <Lock size={17} />
            <input id="password" type={show ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" aria-invalid={!!errors.password} />
            <button type="button" className="icon-btn plain" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>
              {show ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
          {errors.password && <span className="error-text">{errors.password}</span>}
        </div>

        <button className="btn btn-primary btn-block" type="submit" disabled={busy}>
          <LogIn size={18} /> {busy ? 'Signing in...' : 'Sign In'}
        </button>

        <p className="auth-switch">
          New here? <a href="#/register">Create Account</a>
        </p>
        <p className="meta small center">Demo authentication stored in your browser only. Not production-secure.</p>
      </form>
    </div>
  );
}
