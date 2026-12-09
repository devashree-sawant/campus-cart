import { useCallback, useEffect, useState } from 'react';
import { AuthContext } from './authContext';
import { authService, TOKEN_STORAGE_KEY, userService } from '../services/api';
import { extractErrorMessage } from '../utils/constants';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [badges, setBadges] = useState([]);
  const [authLoading, setAuthLoading] = useState(() =>
    Boolean(localStorage.getItem(TOKEN_STORAGE_KEY))
  );
  const [authError, setAuthError] = useState('');

  const loadCurrentUser = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) {
      setUser(null);
      setBadges([]);
      setAuthLoading(false);
      return null;
    }

    setAuthLoading(true);
    try {
      const res = await authService.getCurrentUser();
      setUser(res.data.user);
      setBadges(res.data.badges || []);
      setAuthError('');
      return res.data.user;
    } catch (err) {
      if (err?.response?.status === 401 || err?.response?.status === 403) {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        setUser(null);
        setBadges([]);
      }
      setAuthError(extractErrorMessage(err, 'Unable to verify session.'));
      return null;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) return;

    let active = true;
    authService
      .getCurrentUser()
      .then((res) => {
        if (!active) return;
        setUser(res.data.user);
        setBadges(res.data.badges || []);
        setAuthError('');
      })
      .catch((err) => {
        if (!active) return;
        if (err?.response?.status === 401 || err?.response?.status === 403) {
          localStorage.removeItem(TOKEN_STORAGE_KEY);
          setUser(null);
          setBadges([]);
        }
        setAuthError(extractErrorMessage(err, 'Unable to verify session.'));
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (credentials) => {
    setAuthError('');
    const res = await authService.login(credentials);
    if (res.data?.token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, res.data.token);
    }
    setUser(res.data.user);
    return res.data;
  }, []);

  const register = useCallback(async (payload) => {
    setAuthError('');
    const res = await authService.register(payload);
    if (res.data?.token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, res.data.token);
    }
    setUser(res.data.user);
    return res.data;
  }, []);

  const updateProfile = useCallback(async (updates) => {
    const res = await userService.updateMe(updates);
    setUser((prev) => ({ ...(prev || {}), ...res.data.user }));
    return res.data.user;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setUser(null);
    setBadges([]);
    setAuthError('');
  }, []);

  const value = {
    user,
    badges,
    authLoading,
    authError,
    isAuthenticated: Boolean(user),
    isAdmin: user?.role === 'admin',
    login,
    register,
    logout,
    updateProfile,
    refreshUser: loadCurrentUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
