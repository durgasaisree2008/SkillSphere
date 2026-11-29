import { LayoutDashboard, User, Sparkles, Award, Users, Settings, LogOut, X } from 'lucide-react';
import Logo from './Logo.jsx';

export const NAV = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'profile', label: 'My Profile', icon: User },
  { id: 'skills', label: 'My Skills', icon: Sparkles },
  { id: 'certificates', label: 'Certificates', icon: Award },
  { id: 'buddies', label: 'Study Buddies', icon: Users },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ page, navigate, open, onClose, onLogout }) {
  return (
    <>
      {open && <div className="sidebar-overlay" onClick={onClose} />}
      <aside className={'sidebar' + (open ? ' open' : '')} aria-label="Main navigation">
        <div className="sidebar-top">
          <Logo />
          <button className="icon-btn mobile-only" onClick={onClose} aria-label="Close menu">
            <X size={18} />
          </button>
        </div>
        <nav className="nav">
          {NAV.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={'nav-item' + (page === id ? ' active' : '')}
              onClick={() => {
                navigate(id);
                onClose();
              }}
              aria-current={page === id ? 'page' : undefined}
            >
              <Icon size={19} />
              <span>{label}</span>
            </button>
          ))}
        </nav>
        <button className="nav-item logout" onClick={onLogout}>
          <LogOut size={19} />
          <span>Logout</span>
        </button>
      </aside>
    </>
  );
}
