// Thin wrapper around localStorage. All app data lives here except certificate files (see database.js).
const USERS = 'ss_users';
const SESSION = 'ss_session';
const THEME = 'ss_theme';

export function read(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch {
    return fallback;
  }
}
export function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export const getUsers = () => read(USERS, []);
export const saveUsers = (u) => write(USERS, u);
export const getSession = () => read(SESSION, null);
export const setSession = (id) => (id ? write(SESSION, id) : localStorage.removeItem(SESSION));
export const getUserData = (id) => read('ss_data_' + id, null);
export const saveUserData = (id, d) => write('ss_data_' + id, d);
export const getTheme = () => read(THEME, 'galaxy');
export const saveTheme = (t) => write(THEME, t);
