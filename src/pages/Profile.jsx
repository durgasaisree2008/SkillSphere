import { useState } from 'react';
import { Pencil, Save, X, Plus } from 'lucide-react';
import Avatar from '../components/Avatar.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../components/Toast.jsx';
import { DEPARTMENTS, YEARS, INTEREST_SUGGESTIONS } from '../utils/seed.js';
import { withActivity } from '../utils/helpers.js';

export default function Profile() {
  const { data, update } = useAuth();
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(data.profile);
  const [errors, setErrors] = useState({});
  const [newInterest, setNewInterest] = useState('');

  const startEdit = () => {
    setForm({ ...data.profile, cgpa: data.profile.cgpa === '' ? '' : String(data.profile.cgpa) });
    setErrors({});
    setEditing(true);
  };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const addInterest = (name) => {
    const v = name.trim();
    if (!v) return;
    if (form.interests.some((i) => i.toLowerCase() === v.toLowerCase())) return;
    setForm({ ...form, interests: [...form.interests, v] });
    setNewInterest('');
  };
  const removeInterest = (name) => setForm({ ...form, interests: form.interests.filter((i) => i !== name) });

  const save = (e) => {
    e.preventDefault();
    const errs = {};
    if (form.name.trim().length < 2) errs.name = 'Name must be at least 2 characters.';
    if (form.cgpa !== '' && (isNaN(Number(form.cgpa)) || Number(form.cgpa) < 0 || Number(form.cgpa) > 10)) errs.cgpa = 'CGPA must be a number between 0 and 10.';
    if (form.bio.length > 300) errs.bio = 'Bio must be 300 characters or fewer.';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    update((d) =>
      withActivity(
        { ...d, profile: { ...form, name: form.name.trim(), college: form.college.trim(), bio: form.bio.trim(), cgpa: form.cgpa === '' ? '' : Number(form.cgpa) } },
        'Updated profile details'
      )
    );
    setEditing(false);
    toast('Profile saved');
  };

  const p = data.profile;
  const view = editing ? form : p;
  const suggestions = INTEREST_SUGGESTIONS.filter((s) => !form.interests.some((i) => i.toLowerCase() === s.toLowerCase())).slice(0, 6);

  return (
    <div className="page">
      <div className="card profile-card">
        <div className="profile-top">
          <Avatar name={p.name} size={84} />
          <div>
            <h2>{p.name}</h2>
            <p className="muted-card">{p.department || 'Department not set'} {p.year ? ' | ' + p.year : ''}</p>
          </div>
          {!editing && (
            <button className="btn btn-primary push-right" onClick={startEdit}>
              <Pencil size={16} /> Edit Profile
            </button>
          )}
        </div>

        <form onSubmit={save} noValidate>
          <fieldset disabled={!editing} className="plain-fieldset">
            <div className="form-grid">
              <div className="field">
                <label htmlFor="p-name">Full name</label>
                <input id="p-name" value={view.name} onChange={set('name')} />
                {errors.name && <span className="error-text">{errors.name}</span>}
              </div>
              <div className="field">
                <label htmlFor="p-email">Email</label>
                <input id="p-email" value={p.email} readOnly disabled />
                <span className="meta small">Login email cannot be changed in the demo.</span>
              </div>
              <div className="field">
                <label htmlFor="p-college">College name</label>
                <input id="p-college" value={view.college} onChange={set('college')} placeholder="Your college" />
              </div>
              <div className="field">
                <label htmlFor="p-dept">Department</label>
                <select id="p-dept" value={view.department} onChange={set('department')}>
                  <option value="">Select department</option>
                  {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="p-year">Academic year</label>
                <select id="p-year" value={view.year} onChange={set('year')}>
                  <option value="">Select year</option>
                  {YEARS.map((y) => <option key={y}>{y}</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="p-cgpa">CGPA (0 - 10)</label>
                <input id="p-cgpa" inputMode="decimal" value={view.cgpa} onChange={set('cgpa')} placeholder="e.g. 8.5" />
                {errors.cgpa && <span className="error-text">{errors.cgpa}</span>}
              </div>
            </div>

            <div className="field">
              <label htmlFor="p-bio">Short bio</label>
              <textarea id="p-bio" rows="3" value={view.bio} onChange={set('bio')} placeholder="Tell classmates a little about yourself" />
              <span className="meta small">{view.bio.length}/300</span>
              {errors.bio && <span className="error-text">{errors.bio}</span>}
            </div>

            <div className="field">
              <span className="label-text">Areas of interest</span>
              <div className="chips">
                {view.interests.length === 0 && <span className="meta">No interests added yet.</span>}
                {view.interests.map((i) => (
                  <span key={i} className="chip chip-alt">
                    {i}
                    {editing && (
                      <button type="button" className="chip-x" onClick={() => removeInterest(i)} aria-label={'Remove ' + i}>
                        <X size={12} />
                      </button>
                    )}
                  </span>
                ))}
              </div>
              {editing && (
                <>
                  <div className="inline-add">
                    <input value={newInterest} onChange={(e) => setNewInterest(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addInterest(newInterest); } }} placeholder="Add an interest" aria-label="Add an interest" />
                    <button type="button" className="btn btn-ghost" onClick={() => addInterest(newInterest)}><Plus size={16} /> Add</button>
                  </div>
                  <div className="chips">
                    {suggestions.map((s) => (
                      <button type="button" key={s} className="chip chip-btn" onClick={() => addInterest(s)}>+ {s}</button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </fieldset>

          {editing && (
            <div className="form-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setEditing(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary"><Save size={16} /> Save Changes</button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
