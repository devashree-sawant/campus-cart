import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckCheck,
  Megaphone,
  MessageSquare,
  ShieldCheck,
  Tag,
} from 'lucide-react';
import { useMarketplace } from '../context/useMarketplace';
import { extractErrorMessage, formatRelativeTime } from '../utils/constants';
import EmptyState from '../components/EmptyState';

const TYPE_ICONS = {
  message: MessageSquare,
  wanted: Megaphone,
  price: Tag,
  exchange: Tag,
  badge: ShieldCheck,
  system: ShieldCheck,
};

export default function NotificationsPage() {
  const {
    notifications,
    refreshNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    showToast,
  } = useMarketplace();
  const [filter, setFilter] = useState('all');
  const navigate = useNavigate();

  useEffect(() => {
    refreshNotifications();
  }, [refreshNotifications]);

  const filtered = useMemo(() => {
    if (filter === 'unread') return notifications.filter((n) => !n.read);
    if (filter === 'all') return notifications;
    return notifications.filter((n) => n.type === filter);
  }, [notifications, filter]);

  const handleOpen = async (notif) => {
    try {
      if (!notif.read) {
        await markNotificationRead(notif._id);
      }
      if (notif.link) {
        navigate(notif.link);
      }
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not update notification.'), 'info');
    }
  };

  return (
    <div className="container page-content narrow-container">
      <div className="page-header-row">
        <div>
          <h1>Notifications</h1>
          <p>Stay updated on buyer messages, exchanges, and wanted matches</p>
        </div>

        <button
          type="button"
          className="btn btn-outline-navy btn-sm"
          onClick={() =>
            markAllNotificationsRead().catch((err) =>
              showToast(extractErrorMessage(err, 'Update failed.'), 'info')
            )
          }
        >
          <CheckCheck size={16} />
          <span>Mark All Read</span>
        </button>
      </div>

      <div className="tabs-row">
        {[
          { id: 'all', label: 'All' },
          { id: 'unread', label: 'Unread' },
          { id: 'message', label: 'Messages' },
          { id: 'exchange', label: 'Exchanges' },
          { id: 'wanted', label: 'Wanted Matches' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`tab-btn ${filter === tab.id ? 'is-active' : ''}`}
            onClick={() => setFilter(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications in this view"
          description="You're all caught up on campus marketplace updates."
          actionLabel="Explore Marketplace"
          actionTo="/explore"
        />
      ) : (
        <div className="notifications-list">
          {filtered.map((notif) => {
            const Icon = TYPE_ICONS[notif.type] || Bell;
            return (
              <div
                key={notif._id}
                className={`notification-row ${notif.read ? '' : 'is-unread'}`}
              >
                <div className="notification-icon-wrap">
                  <Icon size={18} />
                </div>
                <div className="notification-body">
                  <div className="notification-top">
                    <strong>{notif.title}</strong>
                    <span>{formatRelativeTime(notif.createdAt)}</span>
                  </div>
                  <p>{notif.body}</p>
                </div>
                <div className="notification-actions">
                  <button
                    type="button"
                    className="btn btn-outline-navy btn-sm"
                    onClick={() => handleOpen(notif)}
                  >
                    Open
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
