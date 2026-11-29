// Simple, explainable study-buddy matching.
// Score (0-100) = 55% shared skills + 40% shared interests + 5% same department.
const norm = (s) => String(s).trim().toLowerCase();

function overlap(mine, theirs) {
  const set = new Set(mine.map(norm));
  const common = theirs.filter((t) => set.has(norm(t)));
  const denom = Math.max(1, Math.min(mine.length, theirs.length));
  return { common, ratio: Math.min(1, common.length / denom) };
}

export function computeMatch(me, other) {
  const s = overlap(me.skills, other.skills);
  const i = overlap(me.interests, other.interests);
  const sameDept = !!(me.department && other.department && norm(me.department) === norm(other.department));
  const score = Math.min(100, Math.round(55 * s.ratio + 40 * i.ratio + (sameDept ? 5 : 0)));
  return { score, commonSkills: s.common, commonInterests: i.common, sameDept };
}

export function explainMatch(m) {
  const parts = [];
  if (m.commonSkills.length) parts.push('Shared skills: ' + m.commonSkills.join(', '));
  if (m.commonInterests.length) parts.push('Shared interests: ' + m.commonInterests.join(', '));
  if (m.sameDept) parts.push('Same department');
  return parts.length ? parts.join(' | ') : 'Not much in common yet - a chance to learn something new!';
}
