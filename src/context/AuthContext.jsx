import { createContext, useContext, useRef, useState, useCallback } from 'react';
import { getUsers, saveUsers, getSession, setSession, getUserData, saveUserData } from '../utils/storage.js';
import { createInitialData } from '../utils/seed.js';
import { hashPassword, uid, validEmail } from '../utils/helpers.js';

const AuthCtx = createContext(null);

function loadInitial() {
  const id = getSession();
  const user = id ? getUsers().find((u) => u.id === id) : null;
  if (!user) return { user: null, data: null };
  let data = getUserData(user.id);
  if (!data) {
    data = createInitialData({ name: user.name, email: user.email, college: '', department: '', year: '' });
    saveUserData(user.id, data);
  }
  return { user, data };
}

export function AuthProvider({ children }) {
  const [state, setStateRaw] = useState(loadInitial);
  const ref = useRef(state);
  const setState = (s) => {
    ref.current = s;
    setStateRaw(s);
  };

  const register = useCallback(async (form) => {
    const email = form.email.trim().toLowerCase();
    if (!validEmail(email)) return { ok: false, error: 'Please enter a valid email address.' };
    const users = getUsers();
    if (users.some((u) => u.email === email)) return { ok: false, error: 'An account with this email already exists.' };
    const user = { id: uid(), email, name: form.name.trim(), passwordHash: await hashPassword(form.password), createdAt: Date.now() };
    saveUsers([...users, user]);
    saveUserData(user.id, createInitialData({ name: user.name, email, college: form.college.trim(), department: form.department, year: form.year }));
    return { ok: true };
  }, []);

  const login = useCallback(async (emailRaw, password) => {
    const email = emailRaw.trim().toLowerCase();
    const user = getUsers().find((u) => u.email === email);
    if (!user) return { ok: false, error: 'No account found with this email. Try creating one.' };
    if (user.passwordHash !== (await hashPassword(password))) return { ok: false, error: 'Incorrect password. Please try again.' };
    setSession(user.id);
    let data = getUserData(user.id);
    if (!data) {
      data = createInitialData({ name: user.name, email: user.email, college: '', department: '', year: '' });
      saveUserData(user.id, data);
    }
    setState({ user, data });
    return { ok: true };
  }, []);

  const logout = useCallback(() => {
    setSession(null);
    setState({ user: null, data: null });
  }, []);

  // update(fn): fn receives the current data and must return the new data.
  const update = useCallback((fn) => {
    const cur = ref.current;
    if (!cur.user) return;
    const next = fn(cur.data);
    saveUserData(cur.user.id, next);
    setState({ user: cur.user, data: next });
  }, []);

  return <AuthCtx.Provider value={{ user: state.user, data: state.data, register, login, logout, update }}>{children}</AuthCtx.Provider>;
}

export const useAuth = () => useContext(AuthCtx);
