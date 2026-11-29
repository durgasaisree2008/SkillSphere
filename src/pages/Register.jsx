import { useState } from 'react';
import { UserPlus, Eye, EyeOff, AlertCircle } from 'lucide-react';
import Logo from '../components/Logo.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { validEmail } from '../utils/helpers.js';
import { DEPARTMENTS, YEARS } from '../utils/seed.js';

function Field({ id, label, error, children }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children}
      {error && <span className="error-text">{error}</span>}
    </div>
  );
}

export default function Register({ navigate, onDone }) {
  const { register } = useAuth();
  const [f, setF] = useState({ name: '', email: '', password: '', confirm: '', college: '', department: '', year: '' });
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setFormError('');
    const errs = {};
    if (f.name.trim().length < 2) errs.name = 'Please enter your full name.';
    if (!validEmail(f.email.trim())) errs.email = 'Enter a valid email address.';
    if (f.password.length < 6) errs.password = 'Password must be at least 6 characters.';
    if (f.confirm !== f.password) errs.confirm = 'Passwords do not match.';
    if (!f.college.trim()) errs.college = 'College name is required.';
    if (!f.department) errs.department = 'Select your department.';
    if (!f.year) errs.year = 'Select your year of study.';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    const res = await register(f);
    setBusy(false);
    if (!res.ok) setFormError(res.error);
    else onDone(f.email.trim().toLowerCase());
  };



  return (
    <div className="auth-page single">
      <form className="card auth-card wide" onSubmit={submit} noValidate>
        <Logo />
        <h2>Create your account</h2>
        <p className="muted-card">Join SkillSphere and start tracking your growth.</p>
        {formError && <div className="alert error" role="alert"><AlertCircle size={18} /> {formError}</div>}

        <div className="form-grid">
          <Field id="name" label="Full name" error={errors.name}>
            <input id="name" value={f.name} onChange={set('name')} autoComplete="name" placeholder="Your full name" />
          </Field>
          <Field id="email" label="Email address" error={errors.email}>
            <input id="email" type="email" value={f.email} onChange={set('email')} autoComplete="email" placeholder="you@college.edu" />
          </Field>
          <Field id="password" label="Password" error={errors.password}>
            <div className="input-wrap">
              <input id="password" type={show ? 'text' : 'password'} value={f.password} onChange={set('password')} autoComplete="new-password" placeholder="At least 6 characters" />
              <button type="button" className="icon-btn plain" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>
                {show ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </Field>
          <Field id="confirm" label="Confirm password" error={errors.confirm}>
            <input id="confirm" type={show ? 'text' : 'password'} value={f.confirm} onChange={set('confirm')} autoComplete="new-password" placeholder="Repeat password" />
          </Field>
          <Field id="college" label="College name" error={errors.college}>
            <input id="college" value={f.college} onChange={set('college')} placeholder="Your college" />
          </Field>
          <Field id="department" label="Department" error={errors.department}>
            <select id="department" value={f.department} onChange={set('department')}>
              <option value="">Select department</option>
              {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
            </select>
          </Field>
          <Field id="year" label="Year of study" error={errors.year}>
            <select id="year" value={f.year} onChange={set('year')}>
              <option value="">Select year</option>
              {YEARS.map((y) => <option key={y}>{y}</option>)}
            </select>
          </Field>
        </div>

        <button className="btn btn-primary btn-block" type="submit" disabled={busy}>
          <UserPlus size={18} /> {busy ? 'Creating...' : 'Create Account'}
        </button>
        <p className="auth-switch">
          Already have an account? <a href="#/login">Sign In</a>
        </p>
      </form>
    </div>
  );
}
