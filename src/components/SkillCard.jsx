import { Pencil, Trash2 } from 'lucide-react';

const TONES = { Programming: 'lavender', 'Web Development': 'blue', Database: 'sage', 'AI & Machine Learning': 'pink', Cybersecurity: 'peach', Design: 'pink', 'Soft Skills': 'sage', Other: 'lavender' };

export default function SkillCard({ skill, onEdit, onDelete, onProgress }) {
  return (
    <article className={'card skill-card tone-' + (TONES[skill.category] || 'lavender')}>
      <div className="skill-head">
        <div>
          <h3>{skill.name}</h3>
          <span className="chip">{skill.category}</span>
        </div>
        <span className={'badge level-' + skill.level.toLowerCase()}>{skill.level}</span>
      </div>
      <div className="progress-row">
        <div className="progress" role="progressbar" aria-valuenow={skill.progress} aria-valuemin="0" aria-valuemax="100" aria-label={skill.name + ' progress'}>
          <div className="progress-fill" style={{ width: skill.progress + '%' }} />
        </div>
        <strong>{skill.progress}%</strong>
      </div>
      <input
        type="range"
        min="0"
        max="100"
        step="5"
        value={skill.progress}
        onChange={(e) => onProgress(skill.id, Number(e.target.value))}
        aria-label={'Update progress for ' + skill.name}
      />
      <div className="card-actions">
        <button className="btn btn-small btn-ghost" onClick={() => onEdit(skill)}>
          <Pencil size={15} /> Edit
        </button>
        <button className="btn btn-small btn-ghost danger-text" onClick={() => onDelete(skill)}>
          <Trash2 size={15} /> Delete
        </button>
      </div>
    </article>
  );
}
