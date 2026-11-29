import { initials } from '../utils/helpers.js';

export default function Avatar({ name, hue = 262, size = 48 }) {
  return (
    <div
      className="avatar"
      role="img"
      aria-label={'Avatar of ' + name}
      style={{
        width: size,
        height: size,
        fontSize: size * 0.38,
        background: `linear-gradient(135deg, hsl(${hue} 85% 78%), hsl(${(hue + 50) % 360} 85% 70%))`,
      }}
    >
      {initials(name)}
    </div>
  );
}
