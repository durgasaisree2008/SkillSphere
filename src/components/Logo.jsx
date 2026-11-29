import { Sparkles } from 'lucide-react';

export default function Logo({ size = 'md' }) {
  return (
    <div className={'logo logo-' + size}>
      <span className="logo-mark" aria-hidden="true">
        <Sparkles size={size === 'lg' ? 28 : 20} />
      </span>
      <span className="logo-text">SkillSphere</span>
    </div>
  );
}
