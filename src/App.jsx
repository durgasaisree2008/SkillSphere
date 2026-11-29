import { useEffect, useState } from 'react';
import { useAuth } from './context/AuthContext.jsx';
import Sidebar, { NAV } from './components/Sidebar.jsx';
import Navbar from './components/Navbar.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Profile from './pages/Profile.jsx';
import Skills from './pages/Skills.jsx';
import Certificates from './pages/Certificates.jsx';
import StudyBuddies from './pages/StudyBuddies.jsx';
import Settings from './pages/Settings.jsx';

const PAGES = {
  overview: Dashboard,
  profile: Profile,
  skills: Skills,
  certificates: Certificates,
  buddies: StudyBuddies,
  settings: Settings,
};

const readHash = () => window.location.hash.replace(/^#\/?/, '');

export default function App() {
  const { user, data, logout } = useAuth();
  const [route, setRoute] = useState(readHash());
  const [menuOpen, setMenuOpen] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const onHash = () => setRoute(readHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const navigate = (to) => {
    window.location.hash = '/' + to;
    window.scrollTo({ top: 0 });
  };

  // Apply user preferences (reduced motion, stars) to the document.
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-motion', data?.prefs?.reduceMotion ? 'reduced' : 'full');
    root.setAttribute('data-stars', data?.prefs?.showStars === false ? 'off' : 'on');
  }, [data?.prefs?.reduceMotion, data?.prefs?.showStars]);

  const Background = (
    <div className="galaxy" aria-hidden="true">
      <div className="stars" />
      <div className="stars stars2" />
      <div className="stars stars3" />
      <div className="orb orb1" />
      <div className="orb orb2" />
    </div>
  );

  if (!user) {
    return (
      <>
        {Background}
        {route === 'register' ? (
          <Register
            navigate={navigate}
            onDone={(email) => {
              setNotice('Account created! Please sign in with ' + email + '.');
              navigate('login');
            }}
          />
        ) : (
          <Login navigate={navigate} notice={notice} clearNotice={() => setNotice('')} />
        )}
      </>
    );
  }

  const page = PAGES[route] ? route : 'overview';
  const Page = PAGES[page];
  const title = NAV.find((n) => n.id === page).label;

  const doLogout = () => {
    logout();
    window.location.hash = '/login';
  };

  return (
    <>
      {Background}
      <div className="app">
        <Sidebar page={page} navigate={navigate} open={menuOpen} onClose={() => setMenuOpen(false)} onLogout={doLogout} />
        <div className="main">
          <Navbar title={title} name={data.profile.name} onMenu={() => setMenuOpen(true)} />
          <main className="content" key={page}>
            <Page navigate={navigate} onLogout={doLogout} />
          </main>
        </div>
      </div>
    </>
  );
}
