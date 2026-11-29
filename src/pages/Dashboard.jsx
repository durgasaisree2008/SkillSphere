import { GraduationCap, Sparkles, Award, Users, Activity, TrendingUp } from 'lucide-react';
import StatCard from '../components/StatCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { timeAgo } from '../utils/helpers.js';

export default function Dashboard({ navigate }) {
  const { data } = useAuth();
  const p = data.profile;

  const checks = [p.name, p.email, p.college, p.department, p.year, p.cgpa, p.bio, p.interests.length ? 'x' : ''];
  const done = checks.filter((v) => String(v ?? '').trim() !== '').length;
  const pct = Math.round((done / checks.length) * 100);

  const avg = data.skills.length ? Math.round(data.skills.reduce((s, k) => s + k.progress, 0) / data.skills.length) : 0;
  const topSkills = [...data.skills].sort((a, b) => b.progress - a.progress).slice(0, 6);
  const levels = ['Beginner', 'Intermediate', 'Advanced'].map((l) => ({ l, n: data.skills.filter((s) => s.level === l).length }));

  return (
    <div className="page">
      <section className="welcome card">
        <div>
          <h2>Welcome back, {p.name.split(' ')[0]}!</h2>
          <p className="muted-card">Small steps every day add up. Here is where your journey stands today.</p>
          <div className="welcome-actions">
            <button className="btn btn-primary" onClick={() => navigate('skills')}>Update skills</button>
            <button className="btn btn-ghost" onClick={() => navigate('buddies')}>Find study buddies</button>
          </div>
        </div>
        <div className="ring-wrap">
          <div className="ring" style={{ '--pct': pct }} role="img" aria-label={'Profile ' + pct + ' percent complete'}>
            <span>{pct}%</span>
          </div>
          <p className="meta small center">Profile complete</p>
          {pct < 100 && <button className="link-btn" onClick={() => navigate('profile')}>Finish profile</button>}
        </div>
      </section>

      <section className="stats-grid">
        <StatCard icon={GraduationCap} label="Current CGPA" value={p.cgpa !== '' ? Number(p.cgpa).toFixed(2) : 'Not set'} hint={p.cgpa === '' ? 'Add it in My Profile' : 'out of 10'} tone="peach" />
        <StatCard icon={Sparkles} label="Total skills" value={data.skills.length} hint={'Average progress ' + avg + '%'} tone="lavender" />
        <StatCard icon={Award} label="Certificates" value={data.certificates.length} hint="Uploaded files" tone="sage" />
        <StatCard icon={Users} label="Study buddies" value={data.buddy.buddies.length} hint={data.buddy.incoming.length + ' request(s) waiting'} tone="blue" />
      </section>

      <section className="two-col">
        <div className="card">
          <h3 className="card-title"><TrendingUp size={18} /> Skills progress overview</h3>
          {topSkills.length === 0 ? (
            <p className="empty-small">No skills yet. Add your first skill to see progress here.</p>
          ) : (
            <ul className="bars">
              {topSkills.map((s) => (
                <li key={s.id}>
                  <div className="bar-label"><span>{s.name}</span><strong>{s.progress}%</strong></div>
                  <div className="progress" role="progressbar" aria-valuenow={s.progress} aria-valuemin="0" aria-valuemax="100" aria-label={s.name + ' progress'}>
                    <div className="progress-fill" style={{ width: s.progress + '%' }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
          <div className="level-row">
            {levels.map((x) => <span key={x.l} className="chip">{x.l}: {x.n}</span>)}
          </div>
        </div>

        <div className="card">
          <h3 className="card-title"><Activity size={18} /> Recent activity</h3>
          <ul className="activity">
            {data.activity.slice(0, 7).map((a) => (
              <li key={a.id}>
                <span className="dot" aria-hidden="true" />
                <div>
                  <p>{a.text}</p>
                  <span className="meta small">{timeAgo(a.time)}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
