import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api } from '../api/client';

const AuthContext = createContext(null);

const LS_USER_TOKEN = 'iqaz.userToken';
const LS_CHILD_TOKEN = 'iqaz.childToken';
const LS_CHILD = 'iqaz.child';
const LS_GUEST = 'iqaz.guest';

let guestRequest = null; // gộp các lần gọi trùng để không tạo hai hồ sơ khách

export function AuthProvider({ children }) {
  const [userToken, setUserToken] = useState(() => localStorage.getItem(LS_USER_TOKEN) || '');
  const [user, setUser] = useState(null);
  const [childToken, setChildToken] = useState(() => localStorage.getItem(LS_CHILD_TOKEN) || '');
  const [child, setChild] = useState(() => {
    const raw = localStorage.getItem(LS_CHILD);
    return raw ? JSON.parse(raw) : null;
  });
  const [loading, setLoading] = useState(true);
  // true sau khi đăng xuất hoặc hết phiên: đưa về trang đăng nhập thay vì tự vào chế độ khách.
  const [needsLogin, setNeedsLogin] = useState(false);
  const isGuest = !!user && user.role === 'STUDENT' && !user.email && !user.phone;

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
      } catch (err) {
        if (!cancelled && (err.status === 401 || err.status === 403)) {
          setNeedsLogin(!localStorage.getItem(LS_GUEST));
          [LS_USER_TOKEN, LS_CHILD_TOKEN, LS_CHILD, LS_GUEST].forEach((k) => localStorage.removeItem(k));
          setChildToken('');
          setChild(null);
          setUserToken('');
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

  const clearChild = useCallback(() => {
    setChildToken('');
    setChild(null);
    localStorage.removeItem(LS_CHILD_TOKEN);
    localStorage.removeItem(LS_CHILD);
  }, []);

  const applySession = useCallback(
    ({ token, user: u, childToken: ct, child: c }, guest = false) => {
      clearChild(); // không để hồ sơ của phiên trước lẫn sang tài khoản mới
      setUserToken(token);
      setUser(u);
      setNeedsLogin(false);
      localStorage.setItem(LS_USER_TOKEN, token);
      if (guest) localStorage.setItem(LS_GUEST, '1');
      else localStorage.removeItem(LS_GUEST);
      applyChildSession(ct, c);
      return u;
    },
    [applyChildSession, clearChild]
  );

  const login = useCallback(async (payload) => applySession(await api.login(payload)), [applySession]);

  const startGuest = useCallback(async () => {
    guestRequest ||= api.guest().finally(() => { guestRequest = null; });
    return applySession(await guestRequest, true);
  }, [applySession]);

  const register = useCallback(
    async (payload) => applySession(await api.register(payload, isGuest ? userToken : undefined)),
    [applySession, isGuest, userToken]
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

  const logout = useCallback(() => {
    setNeedsLogin(true);
    localStorage.removeItem(LS_GUEST);
    setUserToken('');
    setUser(null);
    localStorage.removeItem(LS_USER_TOKEN);
    clearChild();
  }, [clearChild]);

  return (
    <AuthContext.Provider
      value={{ userToken, user, childToken, child, loading, isGuest, needsLogin, startGuest, login, register, logout, selectChild, clearChild, setChild }}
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
