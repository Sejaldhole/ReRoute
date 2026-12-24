import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  Flag,
  LayoutDashboard,
  PackagePlus,
  Search,
  ShieldCheck,
  Home,
  LogOut,
  X,
} from 'lucide-react';
import { Logo } from './Logo';
import { Badge } from '../ui';
import { useAuth } from '../../context/AuthContext';
import './Sidebar.css';

const workspaceNav = [
  {
    to: '/app',
    label: 'Dashboard',
    icon: LayoutDashboard,
    end: true,
  },
  {
    to: '/app/provider',
    label: 'Provider Hub',
    icon: PackagePlus,
  },
  {
    to: '/app/seeker',
    label: 'Seeker Hub',
    icon: Search,
  },
  {
    to: '/app/reports',
    label: 'My Reports',
    icon: Flag,
  },
];

export function Sidebar({ isOpen, onClose }) {
  const { isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    onClose();
    navigate('/login', { replace: true });
  };

  return (
    <>
      {isOpen && (
        <div
          className="rr-sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside
        className={`rr-sidebar ${isOpen ? 'rr-sidebar--open' : ''}`}
        aria-label="Application navigation"
      >
        <div className="rr-sidebar__header">
          <Logo to="/" size="sm" />
          <button
            type="button"
            className="rr-sidebar__close"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <div className="rr-sidebar__body">
          <div className="rr-sidebar__section">
            <span className="rr-sidebar__label">Workspace</span>
            <nav className="rr-sidebar__nav">
              {workspaceNav.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `rr-sidebar__link ${isActive ? 'rr-sidebar__link--active' : ''}`
                    }
                  >
                    <Icon size={18} />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>

          {isAdmin && (
            <div className="rr-sidebar__section">
              <span className="rr-sidebar__label">Administration</span>
              <nav className="rr-sidebar__nav">
                <NavLink
                  to="/admin"
                  onClick={onClose}
                  className={({ isActive }) =>
                    `rr-sidebar__link ${isActive ? 'rr-sidebar__link--active' : ''}`
                  }
                >
                  <ShieldCheck size={18} />
                  <span className="rr-sidebar__link-text">Admin Console</span>
                  <Badge variant="amber" className="rr-sidebar__badge">
                    Admin
                  </Badge>
                </NavLink>
              </nav>
            </div>
          )}

          <div className="rr-sidebar__note">
            <p className="rr-sidebar__note-title">Dual-Capability Account</p>
            <p className="rr-sidebar__note-text">
              Every registered member can both list surplus materials and request
              materials from others.
            </p>
          </div>
        </div>

        <div className="rr-sidebar__footer">
          <Link to="/" className="rr-sidebar__footer-link" onClick={onClose}>
            <Home size={16} />
            <span>Public Landing</span>
          </Link>
          <button
            type="button"
            className="rr-sidebar__footer-link"
            onClick={handleLogout}
            style={{ border: 'none', background: 'transparent', textAlign: 'left', width: '100%' }}
          >
            <LogOut size={16} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
