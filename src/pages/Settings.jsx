import { useState } from 'react';
import { Check, LogOut, RotateCcw } from 'lucide-react';
import { useTheme } from '../context/ThemeContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../components/Toast.jsx';
import { ConfirmModal } from '../components/Modal.jsx';
import { createInitialData } from '../utils/seed.js';
import { deleteFile } from '../utils/database.js';
import { fmtDate } from '../utils/helpers.js';

export default function Settings({ onLogout }) {
  const { theme, setTheme, themes } = useTheme();
  const { user, data, update } = useAuth();
  const toast = useToast();
  const [resetOpen, setResetOpen] = useState(false);

  const setPref = (key) => (e) => update((d) => ({ ...d, prefs: { ...d.prefs, [key]: e.target.checked } }));

  const reset = async () => {
    for (const c of data.certificates) {
      try { await deleteFile(c.fileId); } catch { /* ignore */ }
    }
    const p = data.profile;
    update(() => createInitialData({ name: p.name, email: p.email, college: p.college, department: p.department, year: p.year }));
    setResetOpen(false);
    toast('Demo data reset');
  };

  return (
    <div className="page">
      <div className="card">
        <h3 className="card-title">Theme</h3>
        <p className="muted-card">Pick a look. Your choice is saved in this browser.</p>
        <div className="theme-grid" role="radiogroup" aria-label="Theme">
          {themes.map((t) => (
            <button key={t.id} role="radio" aria-checked={theme === t.id} className={'theme-option' + (theme === t.id ? ' selected' : '')} onClick={() => setTheme(t.id)}>
              <span className="swatches" aria-hidden="true">
                {t.swatch.map((c) => <span key={c} style={{ background: c }} />)}
              </span>
              <span className="theme-name">{t.name}</span>
              {theme === t.id && <Check size={16} aria-label="Selected" />}
            </button>
          ))}
        </div>
      </div>

      <div className="two-col">
        <div className="card">
          <h3 className="card-title">Account information</h3>
          <dl className="info">
            <dt>Name</dt><dd>{data.profile.name}</dd>
            <dt>Email</dt><dd>{user.email}</dd>
            <dt>College</dt><dd>{data.profile.college || '-'}</dd>
            <dt>Member since</dt><dd>{fmtDate(user.createdAt)}</dd>
          </dl>
          <button className="btn btn-ghost" onClick={onLogout}><LogOut size={16} /> Logout</button>
        </div>

        <div className="card">
          <h3 className="card-title">Preferences</h3>
          <label className="toggle">
            <input type="checkbox" checked={data.prefs.reduceMotion} onChange={setPref('reduceMotion')} />
            <span>Reduce motion and animations</span>
          </label>
          <label className="toggle">
            <input type="checkbox" checked={data.prefs.showStars} onChange={setPref('showStars')} />
            <span>Show twinkling stars in the background</span>
          </label>
          <hr className="divider" />
          <p className="muted-card">Want a fresh start? This restores the sample skills and requests, and removes your uploaded certificates. Your account and profile stay.</p>
          <button className="btn btn-danger" onClick={() => setResetOpen(true)}><RotateCcw size={16} /> Reset demo data</button>
        </div>
      </div>

      <ConfirmModal open={resetOpen} title="Reset demo data?" confirmLabel="Reset" message="This replaces your skills, certificates, activity and buddy data with the starting sample data." onConfirm={reset} onClose={() => setResetOpen(false)} />
    </div>
  );
}
