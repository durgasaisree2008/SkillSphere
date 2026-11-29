import { Menu } from 'lucide-react';
import Avatar from './Avatar.jsx';

export default function Navbar({ title, name, onMenu }) {
  return (
    <header className="navbar">
      <button className="icon-btn mobile-only" onClick={onMenu} aria-label="Open menu">
        <Menu size={20} />
      </button>
      <h1 className="page-title">{title}</h1>
      <div className="nav-user">
        <span className="nav-user-name">{name}</span>
        <Avatar name={name} size={38} />
      </div>
    </header>
  );
}
