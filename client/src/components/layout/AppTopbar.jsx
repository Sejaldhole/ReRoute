import { useEffect, useState } from 'react';
import { Bell, LogOut, Menu, UserCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { notificationService } from '../../services/notificationService';
import { Badge, Button } from '../ui';
import './AppTopbar.css';

export function AppTopbar({ title, subtitle, onMenuClick, isAdmin = false }) {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!isAuthenticated) return undefined;
    let active = true;

    notificationService
      .getNotifications()
      .then((data) => {
        if (!active) return;
        setNotifications(data.notifications || []);
        setUnreadCount(data.unreadCount || 0);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const handleToggleNotif = () => {
    const next = !notifOpen;
    setNotifOpen(next);
    if (next) {
      notificationService
        .getNotifications()
        .then((data) => {
          setNotifications(data.notifications || []);
          setUnreadCount(data.unreadCount || 0);
        })
        .catch(() => {});
    }
  };

  const handleMarkRead = async (id) => {
    try {
      const data = await notificationService.markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      );
      setUnreadCount(data.unreadCount ?? 0);
    } catch {
      // ignore
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch {
      // ignore
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="rr-topbar">
      <div className="rr-topbar__left">
        <button
          type="button"
          className="rr-topbar__menu-btn"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>
        <div>
          <h1 className="rr-topbar__title">{title}</h1>
          {subtitle && <p className="rr-topbar__subtitle">{subtitle}</p>}
        </div>
      </div>

      <div className="rr-topbar__right">
        <Badge
          variant={
            isAdmin || user?.accountType === 'admin' ? 'amber' : 'emerald'
          }
        >
          {user?.accountType === 'admin' ? 'Admin' : 'Member · Provide & Seek'}
        </Badge>

        <div className="rr-notif-wrap">
          <button
            type="button"
            className="rr-notif-btn"
            onClick={handleToggleNotif}
            aria-label="Notifications"
            aria-expanded={notifOpen}
          >
            <Bell size={17} />
            {unreadCount > 0 && (
              <span className="rr-notif-badge">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </button>
          {notifOpen && (
            <div className="rr-notif-popover" role="status">
              <div className="rr-notif-popover__head">
                <div className="rr-notif-popover__title">
                  Notifications ({unreadCount} unread)
                </div>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    className="rr-notif-popover__markall"
                    onClick={handleMarkAllRead}
                  >
                    Mark all read
                  </button>
                )}
              </div>

              {notifications.length === 0 ? (
                <p className="rr-notif-popover__text">
                  No notifications yet. You&apos;ll see updates here when
                  requests or exchanges are updated.
                </p>
              ) : (
                <div className="rr-notif-list">
                  {notifications.map((n) => (
                    <button
                      key={n._id}
                      type="button"
                      className={`rr-notif-item ${!n.isRead ? 'rr-notif-item--unread' : ''}`}
                      onClick={() => !n.isRead && handleMarkRead(n._id)}
                    >
                      <div className="rr-notif-item__title">{n.title}</div>
                      <div className="rr-notif-item__msg">{n.message}</div>
                      <div className="rr-notif-item__time">
                        {new Date(n.createdAt).toLocaleString()}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="rr-topbar__profile" title={user?.email || ''}>
          <UserCircle2 size={20} />
          <span className="rr-topbar__profile-label">
            {user?.name || 'Member'}
          </span>
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={handleLogout}
          leftIcon={<LogOut size={15} />}
          aria-label="Sign out"
        >
          Logout
        </Button>
      </div>
    </header>
  );
}
