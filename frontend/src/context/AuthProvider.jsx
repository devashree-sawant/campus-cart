import { useCallback, useEffect, useState } from 'react';
import { AuthContext } from './authContext';
import { authService, TOKEN_STORAGE_KEY, userService } from '../services/api';
import { extractErrorMessage } from '../utils/constants';

function normalizeUser(user) {
  if (!user) return null;
  const id = user.id || user._id;
  return { ...user, id };
}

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
      const normalized = normalizeUser(res.data.user);
      setUser(normalized);
      setBadges(res.data.badges || []);
      setAuthError('');
      return normalized;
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
        setUser(normalizeUser(res.data.user));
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
    const normalized = normalizeUser(res.data.user);
    setUser(normalized);
    return { ...res.data, user: normalized };
  }, []);

  const register = useCallback(async (payload) => {
    setAuthError('');
    const res = await authService.register(payload);
    if (res.data?.token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, res.data.token);
    }
    const normalized = normalizeUser(res.data.user);
    setUser(normalized);
    return { ...res.data, user: normalized };
  }, []);

  const updateProfile = useCallback(async (updates) => {
    const res = await userService.updateMe(updates);
    let updatedUser = null;
    setUser((prev) => {
      updatedUser = normalizeUser({ ...(prev || {}), ...res.data.user });
      return updatedUser;
    });
    return updatedUser || normalizeUser(res.data.user);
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
