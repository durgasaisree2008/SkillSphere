import { useMemo, useState } from 'react';
import { Users, Clock, Lightbulb, UserCheck, UserPlus, UserMinus, Check, X, Search, Send } from 'lucide-react';
import StatCard from '../components/StatCard.jsx';
import BuddyCard from '../components/BuddyCard.jsx';
import { ConfirmModal } from '../components/Modal.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../components/Toast.jsx';
import { CLASSMATES } from '../utils/seed.js';
import { computeMatch } from '../utils/matching.js';
import { withActivity } from '../utils/helpers.js';

const byId = (id) => CLASSMATES.find((c) => c.id === id);

export default function StudyBuddies() {
  const { data, update } = useAuth();
  const toast = useToast();
  const [tab, setTab] = useState('discover');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('match');
  const [toRemove, setToRemove] = useState(null);

  const { sent, incoming, buddies } = data.buddy;
  const me = { skills: data.skills.map((s) => s.name), interests: data.profile.interests, department: data.profile.department };

  const scored = useMemo(
    () => CLASSMATES.map((c) => ({ person: c, match: computeMatch(me, c) })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [data.skills, data.profile.interests, data.profile.department]
  );
  const matchOf = (id) => scored.find((s) => s.person.id === id).match;

  const connected = new Set([...sent, ...incoming, ...buddies]);
  const suggestedCount = scored.filter((s) => !connected.has(s.person.id) && s.match.score >= 40).length;

  const q = query.trim().toLowerCase();
  const discover = scored
    .filter((s) => !buddies.includes(s.person.id))
    .filter((s) => !q || s.person.name.toLowerCase().includes(q) || s.person.department.toLowerCase().includes(q) || s.person.skills.some((k) => k.toLowerCase().includes(q)) || s.person.interests.some((k) => k.toLowerCase().includes(q)))
    .sort((a, b) => (sort === 'match' ? b.match.score - a.match.score : a.person.name.localeCompare(b.person.name)));

  const act = (fn, activity, message) => {
    update((d) => withActivity({ ...d, buddy: fn(d.buddy) }, activity));
    toast(message);
  };
  const send = (c) => act((b) => ({ ...b, sent: [...b.sent, c.id] }), 'Sent a buddy request to ' + c.name, 'Request sent to ' + c.name);
  const cancel = (c) => act((b) => ({ ...b, sent: b.sent.filter((x) => x !== c.id) }), 'Cancelled request to ' + c.name, 'Request cancelled');
  const accept = (c) => act((b) => ({ ...b, incoming: b.incoming.filter((x) => x !== c.id), buddies: [...b.buddies, c.id] }), 'You and ' + c.name + ' are now study buddies', 'You are now buddies with ' + c.name);
  const reject = (c) => act((b) => ({ ...b, incoming: b.incoming.filter((x) => x !== c.id) }), 'Declined a request from ' + c.name, 'Request declined');
  const simulate = (c) => act((b) => ({ ...b, sent: b.sent.filter((x) => x !== c.id), buddies: [...b.buddies, c.id] }), c.name + ' accepted your buddy request', c.name + ' accepted (demo)');
  const remove = () => {
    const c = toRemove;
    act((b) => ({ ...b, buddies: b.buddies.filter((x) => x !== c.id) }), 'Removed ' + c.name + ' from study buddies', c.name + ' removed');
    setToRemove(null);
  };

  const tabs = [
    { id: 'discover', label: 'Discover', icon: Lightbulb },
    { id: 'requests', label: 'Requests (' + (incoming.length + sent.length) + ')', icon: Clock },
    { id: 'buddies', label: 'My Buddies (' + buddies.length + ')', icon: UserCheck },
  ];

  return (
    <div className="page">
      <section className="stats-grid">
        <StatCard icon={Users} label="Total study buddies" value={buddies.length} tone="sage" />
        <StatCard icon={Clock} label="Pending requests" value={incoming.length + sent.length} hint={incoming.length + ' incoming, ' + sent.length + ' sent'} tone="peach" />
        <StatCard icon={Lightbulb} label="Suggested classmates" value={suggestedCount} hint="40%+ compatibility" tone="lavender" />
        <StatCard icon={UserCheck} label="Accepted buddies" value={buddies.length} tone="blue" />
      </section>

      <div className="tabs" role="tablist" aria-label="Study buddy sections">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button key={id} role="tab" aria-selected={tab === id} className={'tab' + (tab === id ? ' active' : '')} onClick={() => setTab(id)}>
            <Icon size={16} /> {label}
          </button>
        ))}
      </div>

      {tab === 'discover' && (
        <>
          <div className="toolbar">
            <div className="input-wrap search">
              <Search size={17} />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name, department, skill or interest" aria-label="Search classmates" />
            </div>
            <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort classmates">
              <option value="match">Best match first</option>
              <option value="name">Name (A-Z)</option>
            </select>
          </div>
          {discover.length === 0 ? (
            <div className="card empty"><Users size={40} aria-hidden="true" /><h3>No classmates found</h3><p className="muted-card">Try a different search.</p></div>
          ) : (
            <div className="cards-grid">
              {discover.map(({ person, match }) => (
                <BuddyCard key={person.id} person={person} match={match}>
                  {sent.includes(person.id) ? (
                    <button className="btn btn-small btn-ghost" disabled><Send size={15} /> Request sent</button>
                  ) : incoming.includes(person.id) ? (
                    <button className="btn btn-small btn-ghost" onClick={() => setTab('requests')}>Respond in Requests</button>
                  ) : (
                    <button className="btn btn-small btn-primary" onClick={() => send(person)}><UserPlus size={15} /> Send request</button>
                  )}
                </BuddyCard>
              ))}
            </div>
          )}
        </>
      )}

      {tab === 'requests' && (
        <>
          <h3 className="section-title">Incoming requests</h3>
          {incoming.length === 0 ? (
            <div className="card empty small"><p className="muted-card">No incoming requests right now.</p></div>
          ) : (
            <div className="cards-grid">
              {incoming.map((id) => (
                <BuddyCard key={id} person={byId(id)} match={matchOf(id)}>
                  <button className="btn btn-small btn-primary" onClick={() => accept(byId(id))}><Check size={15} /> Accept</button>
                  <button className="btn btn-small btn-ghost danger-text" onClick={() => reject(byId(id))}><X size={15} /> Reject</button>
                </BuddyCard>
              ))}
            </div>
          )}
          <h3 className="section-title">Sent requests</h3>
          {sent.length === 0 ? (
            <div className="card empty small"><p className="muted-card">You have not sent any requests. Find someone in Discover.</p></div>
          ) : (
            <div className="cards-grid">
              {sent.map((id) => (
                <BuddyCard key={id} person={byId(id)} match={matchOf(id)}>
                  <span className="badge">Pending</span>
                  <button className="btn btn-small btn-ghost" onClick={() => cancel(byId(id))}>Cancel</button>
                  <button className="btn btn-small btn-ghost" onClick={() => simulate(byId(id))} title="Demo only: pretend this classmate accepted">Simulate accept (demo)</button>
                </BuddyCard>
              ))}
            </div>
          )}
        </>
      )}

      {tab === 'buddies' && (
        buddies.length === 0 ? (
          <div className="card empty"><Users size={44} aria-hidden="true" /><h3>No study buddies yet</h3><p className="muted-card">Send a request from Discover or accept one from Requests.</p></div>
        ) : (
          <div className="cards-grid">
            {buddies.map((id) => (
              <BuddyCard key={id} person={byId(id)} match={matchOf(id)}>
                <button className="btn btn-small btn-ghost danger-text" onClick={() => setToRemove(byId(id))}><UserMinus size={15} /> Remove buddy</button>
              </BuddyCard>
            ))}
          </div>
        )
      )}

      <ConfirmModal open={!!toRemove} title="Remove study buddy?" confirmLabel="Remove" message={toRemove ? 'Remove ' + toRemove.name + ' from your study buddies?' : ''} onConfirm={remove} onClose={() => setToRemove(null)} />
    </div>
  );
}
