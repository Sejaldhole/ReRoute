import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { AppTopbar } from './AppTopbar';
import './AppShell.css';

const ROUTE_META = {
  '/app': {
    title: 'User Dashboard',
    subtitle: 'Unified overview for your Provider & Seeker activity',
  },
  '/app/provider': {
    title: 'Provider Hub',
    subtitle: 'List surplus materials and manage incoming requests',
  },
  '/app/seeker': {
    title: 'Seeker Hub',
    subtitle: 'Discover available surplus materials and track claims',
  },
  '/app/reports': {
    title: 'My Reports',
    subtitle: 'Track moderation status of your submitted reports',
  },
  '/admin': {
    title: 'Admin Console',
    subtitle: 'Protected platform governance, moderation, and oversight',
    isAdmin: true,
  },
};

export function AppShell() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();

  const meta = ROUTE_META[pathname] || {
    title: 'ReRoute Workspace',
    subtitle: 'Waste Less. Create More.',
  };

  return (
    <div className="rr-shell">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="rr-shell__main">
        <AppTopbar
          title={meta.title}
          subtitle={meta.subtitle}
          isAdmin={Boolean(meta.isAdmin)}
          onMenuClick={() => setSidebarOpen(true)}
        />
        <main className="rr-shell__content">
          <div className="rr-shell__inner">
            <div key={pathname} className="rr-route-enter">
              <Outlet />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
