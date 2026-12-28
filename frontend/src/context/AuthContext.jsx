import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api } from '../api/client';

const AuthContext = createContext(null);

const LS_USER_TOKEN = 'iqaz.userToken';
const LS_CHILD_TOKEN = 'iqaz.childToken';
const LS_CHILD = 'iqaz.child';

export function AuthProvider({ children }) {
  const [userToken, setUserToken] = useState(() => localStorage.getItem(LS_USER_TOKEN) || '');
  const [user, setUser] = useState(null);
  const [childToken, setChildToken] = useState(() => localStorage.getItem(LS_CHILD_TOKEN) || '');
  const [child, setChild] = useState(() => {
    const raw = localStorage.getItem(LS_CHILD);
    return raw ? JSON.parse(raw) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function loadUser() {
      if (!userToken) {
        setLoading(false);
        return;
      }
      try {
        const { user: u } = await api.me(userToken);
        if (!cancelled) setUser(u);
      } catch {
        if (!cancelled) {
          setUserToken('');
          localStorage.removeItem(LS_USER_TOKEN);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadUser();
    return () => {
      cancelled = true;
    };
  }, [userToken]);

  // A STUDENT account carries its own (self-owned) child profile, so login/register
  // return a childToken/child directly - no separate "chọn hồ sơ trẻ" step needed.
  const applyChildSession = useCallback((ct, c) => {
    if (!ct || !c) return;
    setChildToken(ct);
    setChild(c);
    localStorage.setItem(LS_CHILD_TOKEN, ct);
    localStorage.setItem(LS_CHILD, JSON.stringify(c));
  }, []);

  const login = useCallback(
    async (payload) => {
      const { token, user: u, childToken: ct, child: c } = await api.login(payload);
      setUserToken(token);
      setUser(u);
      localStorage.setItem(LS_USER_TOKEN, token);
      applyChildSession(ct, c);
      return u;
    },
    [applyChildSession]
  );

  const register = useCallback(
    async (payload) => {
      const { token, user: u, childToken: ct, child: c } = await api.register(payload);
      setUserToken(token);
      setUser(u);
      localStorage.setItem(LS_USER_TOKEN, token);
      applyChildSession(ct, c);
      return u;
    },
    [applyChildSession]
  );

  const selectChild = useCallback(
    async (childId) => {
      const { childToken: ct, child: c } = await api.selectChild(userToken, childId);
      setChildToken(ct);
      setChild(c);
      localStorage.setItem(LS_CHILD_TOKEN, ct);
      localStorage.setItem(LS_CHILD, JSON.stringify(c));
      return c;
    },
    [userToken]
  );

  const clearChild = useCallback(() => {
    setChildToken('');
    setChild(null);
    localStorage.removeItem(LS_CHILD_TOKEN);
    localStorage.removeItem(LS_CHILD);
  }, []);

  const logout = useCallback(() => {
    setUserToken('');
    setUser(null);
    localStorage.removeItem(LS_USER_TOKEN);
    clearChild();
  }, [clearChild]);

  return (
    <AuthContext.Provider
      value={{ userToken, user, childToken, child, loading, login, register, logout, selectChild, clearChild, setChild }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
