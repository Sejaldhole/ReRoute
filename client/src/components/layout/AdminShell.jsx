import { useState } from 'react';
import { Outlet, useNavigate, useSearchParams } from 'react-router-dom';
import {
  BarChart3,
  ClipboardList,
  Flag,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Badge } from '../ui';
import './AdminShell.css';

const ADMIN_NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'listings', label: 'Material Listings', icon: Package },
  { id: 'requests', label: 'Requests & Exchanges', icon: ClipboardList },
  { id: 'reports', label: 'Reports', icon: Flag },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function AdminShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const activeSection = searchParams.get('tab') || 'overview';

  const handleSelectSection = (id) => {
    setSearchParams({ tab: id });
    setSidebarOpen(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const activeMeta =
    ADMIN_NAV_ITEMS.find((item) => item.id === activeSection) ||
    ADMIN_NAV_ITEMS[0];

  return (
    <div className="rr-admin-shell">
      {sidebarOpen && (
        <div
          className="rr-admin-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`rr-admin-sidebar ${sidebarOpen ? 'rr-admin-sidebar--open' : ''}`}
        aria-label="Admin navigation"
      >
        <div className="rr-admin-sidebar__header">
          <div className="rr-admin-brand">
            <span className="rr-admin-brand__mark">
              <ShieldCheck size={18} />
            </span>
            <div>
              <span className="rr-admin-brand__name">ReRoute Admin</span>
              <span className="rr-admin-brand__sub">Governance Console</span>
            </div>
          </div>
          <button
            type="button"
            className="rr-admin-sidebar__close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close admin sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="rr-admin-sidebar__nav">
          <span className="rr-admin-sidebar__section-label">Management</span>
          {ADMIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`rr-admin-nav-btn ${isActive ? 'rr-admin-nav-btn--active' : ''}`}
                onClick={() => handleSelectSection(item.id)}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="rr-admin-sidebar__footer">
          <button
            type="button"
            className="rr-admin-nav-btn"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="rr-admin-main">
        <header className="rr-admin-topbar">
          <div className="rr-admin-topbar__left">
            <button
              type="button"
              className="rr-admin-topbar__menu"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
            >
              <Menu size={20} />
            </button>
            <h1 className="rr-admin-topbar__title">{activeMeta.label}</h1>
          </div>

          <div className="rr-admin-topbar__right">
            <Badge variant="amber">Administrator</Badge>
            <span style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--color-text-secondary)' }}>
              {user?.name || 'Admin'}
            </span>
          </div>
        </header>

        <main className="rr-admin-content">
          <div className="rr-admin-inner">
            <div key={activeSection} className="rr-admin-route-enter">
              <Outlet context={{ activeSection, onSelectSection: handleSelectSection }} />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
