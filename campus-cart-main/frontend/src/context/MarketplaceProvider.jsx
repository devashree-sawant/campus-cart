import { useCallback, useEffect, useMemo, useState } from 'react';
import { MarketplaceContext } from './marketplaceContext';
import { useAuth } from './useAuth';
import {
  healthService,
  notificationService,
  wishlistService,
} from '../services/api';
import { extractErrorMessage } from '../utils/constants';

export function MarketplaceProvider({ children }) {
  const { isAuthenticated } = useAuth();

  const [backendHealth, setBackendHealth] = useState({
    status: 'checking',
    message: 'Checking backend...',
    services: null,
  });

  const [wishlistItems, setWishlistItems] = useState([]);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, tone = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3500);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const refreshBackendHealth = useCallback(async () => {
    setBackendHealth((prev) => ({
      ...prev,
      status: 'checking',
      message: 'Checking backend...',
    }));
    try {
      const data = await healthService.check();
      const dbUp = data.services?.database?.connected;
      setBackendHealth({
        status: dbUp ? 'online' : 'degraded',
        message: dbUp
          ? 'API & MongoDB connected'
          : 'API online · MongoDB not configured',
        services: data.services || null,
      });
    } catch {
      setBackendHealth({
        status: 'offline',
        message: 'Backend server unreachable',
        services: null,
      });
    }
  }, []);

  useEffect(() => {
    let active = true;
    healthService
      .check()
      .then((data) => {
        if (!active) return;
        const dbUp = data.services?.database?.connected;
        setBackendHealth({
          status: dbUp ? 'online' : 'degraded',
          message: dbUp
            ? 'API & MongoDB connected'
            : 'API online · MongoDB not configured',
          services: data.services || null,
        });
      })
      .catch(() => {
        if (!active) return;
        setBackendHealth({
          status: 'offline',
          message: 'Backend server unreachable',
          services: null,
        });
      });

    return () => {
      active = false;
    };
  }, []);

  const refreshWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      setWishlistItems([]);
      return [];
    }
    setWishlistLoading(true);
    try {
      const res = await wishlistService.getAll();
      const valid = (res.data.items || []).filter((entry) => entry.listing);
      setWishlistItems(valid);
      return valid;
    } catch {
      return [];
    } finally {
      setWishlistLoading(false);
    }
  }, [isAuthenticated]);

  const refreshNotifications = useCallback(async () => {
    if (!isAuthenticated) {
      setNotifications([]);
      return [];
    }
    try {
      const res = await notificationService.getAll();
      setNotifications(res.data.notifications || []);
      return res.data.notifications || [];
    } catch {
      return [];
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) return;

    let active = true;
    wishlistService
      .getAll()
      .then((res) => {
        if (!active) return;
        setWishlistItems((res.data.items || []).filter((e) => e.listing));
      })
      .catch(() => {});

    notificationService
      .getAll()
      .then((res) => {
        if (!active) return;
        setNotifications(res.data.notifications || []);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const activeWishlistItems = useMemo(
    () => (isAuthenticated ? wishlistItems : []),
    [isAuthenticated, wishlistItems]
  );
  const activeNotifications = useMemo(
    () => (isAuthenticated ? notifications : []),
    [isAuthenticated, notifications]
  );

  const wishlistIds = useMemo(
    () =>
      activeWishlistItems
        .map((entry) => entry.listing?._id || entry.listing?.id)
        .filter(Boolean),
    [activeWishlistItems]
  );

  const toggleWishlist = useCallback(
    async (listingId) => {
      if (!isAuthenticated) {
        showToast('Please sign in to save items to your wishlist.', 'info');
        return false;
      }

      const exists = wishlistIds.includes(listingId);
      try {
        if (exists) {
          await wishlistService.remove(listingId);
          setWishlistItems((prev) =>
            prev.filter((e) => (e.listing?._id || e.listing?.id) !== listingId)
          );
          showToast('Removed from Wishlist', 'info');
        } else {
          await wishlistService.add(listingId);
          await refreshWishlist();
          showToast('Saved to Wishlist', 'success');
        }
        return true;
      } catch (err) {
        showToast(extractErrorMessage(err, 'Wishlist update failed.'), 'info');
        return false;
      }
    },
    [isAuthenticated, wishlistIds, refreshWishlist, showToast]
  );

  const markNotificationRead = useCallback(async (id) => {
    await notificationService.markAsRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n._id === id ? { ...n, read: true } : n))
    );
  }, []);

  const markAllNotificationsRead = useCallback(async () => {
    await notificationService.markAllAsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    showToast('All notifications marked as read', 'success');
  }, [showToast]);

  const unreadNotificationsCount = useMemo(
    () => activeNotifications.filter((n) => !n.read).length,
    [activeNotifications]
  );

  const value = {
    backendHealth,
    refreshBackendHealth,
    wishlistItems: activeWishlistItems,
    wishlistIds,
    wishlistLoading,
    refreshWishlist,
    toggleWishlist,
    notifications: activeNotifications,
    unreadNotificationsCount,
    refreshNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    toasts,
    showToast,
    dismissToast,
  };

  return (
    <MarketplaceContext.Provider value={value}>
      {children}
    </MarketplaceContext.Provider>
  );
}
