import { useState, useMemo } from 'react';
import { Plus, Search, Sparkles } from 'lucide-react';
import SkillCard from '../components/SkillCard.jsx';
import Modal, { ConfirmModal } from '../components/Modal.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../components/Toast.jsx';
import { SKILL_CATEGORIES, LEVELS } from '../utils/seed.js';
import { uid, withActivity } from '../utils/helpers.js';

const EMPTY = { name: '', category: 'Programming', level: 'Beginner', progress: 0 };

export default function Skills() {
  const { data, update } = useAuth();
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('All');
  const [modal, setModal] = useState(null); // null | { skill?: existing }
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [toDelete, setToDelete] = useState(null);

  const openAdd = () => { setForm(EMPTY); setError(''); setModal({}); };
  const openEdit = (skill) => { setForm({ ...skill }); setError(''); setModal({ skill }); };

  const save = (e) => {
    e.preventDefault();
    const name = form.name.trim();
    if (!name) return setError('Skill name is required.');
    if (name.length > 40) return setError('Skill name must be 40 characters or fewer.');
    const dup = data.skills.some((s) => s.name.toLowerCase() === name.toLowerCase() && s.id !== form.id);
    if (dup) return setError('You already have a skill with this name.');
    const progress = Math.max(0, Math.min(100, Number(form.progress) || 0));
    if (modal.skill) {
      update((d) => withActivity({ ...d, skills: d.skills.map((s) => (s.id === form.id ? { ...s, name, category: form.category, level: form.level, progress } : s)) }, 'Edited skill: ' + name));
      toast('Skill updated');
    } else {
      update((d) => withActivity({ ...d, skills: [{ id: uid(), name, category: form.category, level: form.level, progress }, ...d.skills] }, 'Added skill: ' + name));
      toast('Skill added');
    }
    setModal(null);
  };

  const setProgress = (id, value) => update((d) => ({ ...d, skills: d.skills.map((s) => (s.id === id ? { ...s, progress: value } : s)) }));

  const confirmDelete = () => {
    update((d) => withActivity({ ...d, skills: d.skills.filter((s) => s.id !== toDelete.id) }, 'Deleted skill: ' + toDelete.name));
    toast('Skill deleted');
    setToDelete(null);
  };

  const shown = useMemo(
    () => data.skills.filter((s) => (cat === 'All' || s.category === cat) && s.name.toLowerCase().includes(query.trim().toLowerCase())),
    [data.skills, cat, query]
  );

  return (
    <div className="page">
      <div className="toolbar">
        <div className="input-wrap search">
          <Search size={17} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search skills" aria-label="Search skills" />
        </div>
        <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Filter by category">
          <option>All</option>
          {SKILL_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <button className="btn btn-primary" onClick={openAdd}><Plus size={17} /> Add Skill</button>
      </div>

      {shown.length === 0 ? (
        <div className="card empty">
          <Sparkles size={40} aria-hidden="true" />
          <h3>{data.skills.length === 0 ? 'No skills yet' : 'No skills match your search'}</h3>
          <p className="muted-card">{data.skills.length === 0 ? 'Add your first skill and start tracking your progress.' : 'Try a different search or category.'}</p>
          {data.skills.length === 0 && <button className="btn btn-primary" onClick={openAdd}>Add Skill</button>}
        </div>
      ) : (
        <div className="cards-grid">
          {shown.map((s) => <SkillCard key={s.id} skill={s} onEdit={openEdit} onDelete={setToDelete} onProgress={setProgress} />)}
        </div>
      )}

      <Modal open={!!modal} title={modal?.skill ? 'Edit skill' : 'Add a skill'} onClose={() => setModal(null)}>
        <form onSubmit={save} noValidate>
          {error && <div className="alert error" role="alert">{error}</div>}
          <div className="field">
            <label htmlFor="sk-name">Skill name</label>
            <input id="sk-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. React" autoFocus />
          </div>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="sk-cat">Category</label>
              <select id="sk-cat" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {SKILL_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="field">
              <label htmlFor="sk-level">Proficiency level</label>
              <select id="sk-level" value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}>
                {LEVELS.map((l) => <option key={l}>{l}</option>)}
              </select>
            </div>
          </div>
          <div className="field">
            <label htmlFor="sk-progress">Progress: {form.progress}%</label>
            <input id="sk-progress" type="range" min="0" max="100" step="5" value={form.progress} onChange={(e) => setForm({ ...form, progress: Number(e.target.value) })} />
          </div>
          <div className="form-actions">
            <button type="button" className="btn btn-ghost" onClick={() => setModal(null)}>Cancel</button>
            <button type="submit" className="btn btn-primary">{modal?.skill ? 'Save changes' : 'Add skill'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal open={!!toDelete} title="Delete skill?" message={toDelete ? 'Remove "' + toDelete.name + '" from your skills? This cannot be undone.' : ''} onConfirm={confirmDelete} onClose={() => setToDelete(null)} />
    </div>
  );
}
