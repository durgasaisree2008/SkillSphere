import Avatar from './Avatar.jsx';
import { explainMatch } from '../utils/matching.js';

export default function BuddyCard({ person, match, children }) {
  const common = new Set((match?.commonSkills || []).map((s) => s.toLowerCase()));
  const commonI = new Set((match?.commonInterests || []).map((s) => s.toLowerCase()));
  return (
    <article className="card buddy-card">
      <div className="buddy-head">
        <Avatar name={person.name} hue={person.hue} size={56} />
        <div className="buddy-id">
          <h3>{person.name}</h3>
          <p className="meta">{person.department}</p>
          <p className="meta">{person.year} | CGPA {person.cgpa.toFixed(1)}</p>
        </div>
      </div>

      {match && (
        <div className="match">
          <div className="match-row">
            <span>Compatibility</span>
            <strong>{match.score}%</strong>
          </div>
          <div className="progress" role="progressbar" aria-valuenow={match.score} aria-valuemin="0" aria-valuemax="100" aria-label={'Compatibility with ' + person.name}>
            <div className="progress-fill" style={{ width: match.score + '%' }} />
          </div>
          <p className="meta small">{explainMatch(match)}</p>
        </div>
      )}

      <div className="chips-block">
        <span className="label-sm">Skills</span>
        <div className="chips">
          {person.skills.map((s) => (
            <span key={s} className={'chip' + (common.has(s.toLowerCase()) ? ' chip-match' : '')}>{s}</span>
          ))}
        </div>
      </div>
      <div className="chips-block">
        <span className="label-sm">Interests</span>
        <div className="chips">
          {person.interests.map((s) => (
            <span key={s} className={'chip chip-alt' + (commonI.has(s.toLowerCase()) ? ' chip-match' : '')}>{s}</span>
          ))}
        </div>
      </div>
      <div className="card-actions">{children}</div>
    </article>
  );
}
