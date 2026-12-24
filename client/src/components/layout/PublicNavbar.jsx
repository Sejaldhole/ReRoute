import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, ArrowRight, LogOut } from 'lucide-react';
import { Logo } from './Logo';
import { Button } from '../ui';
import { useAuth } from '../../context/AuthContext';
import './PublicNavbar.css';

export function PublicNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const dashboardPath = isAdmin ? '/admin' : '/app';

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="rr-pubnav">
      <div className="rr-container rr-pubnav__inner">
        <Logo to="/" showTagline />

        <nav className="rr-pubnav__links" aria-label="Primary">
          <a href="#how-it-works" className="rr-pubnav__link">
            How It Works
          </a>
          <a href="#capabilities" className="rr-pubnav__link">
            Provide &amp; Seek
          </a>
          <a href="#benefits" className="rr-pubnav__link">
            Benefits
          </a>
          <a href="#impact" className="rr-pubnav__link">
            Impact
          </a>
          {isAuthenticated && (
            <Link to={dashboardPath} className="rr-pubnav__link">
              {isAdmin ? 'Admin Console' : 'Dashboard'}
            </Link>
          )}
        </nav>

        <div className="rr-pubnav__actions">
          {isAuthenticated ? (
            <>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                leftIcon={<LogOut size={15} />}
              >
                Sign out
              </Button>
              <Button
                variant="primary"
                size="sm"
                to={dashboardPath}
                rightIcon={<ArrowRight size={15} />}
              >
                {isAdmin ? 'Admin Console' : 'Open Dashboard'}
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" to="/login">
                Sign in
              </Button>
              <Button
                variant="primary"
                size="sm"
                to="/register"
                rightIcon={<ArrowRight size={15} />}
              >
                Get Started
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          className="rr-pubnav__toggle"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="rr-pubnav__drawer">
          <div className="rr-container rr-pubnav__drawer-inner">
            <a
              href="#how-it-works"
              className="rr-pubnav__drawer-link"
              onClick={() => setMobileOpen(false)}
            >
              How It Works
            </a>
            <a
              href="#capabilities"
              className="rr-pubnav__drawer-link"
              onClick={() => setMobileOpen(false)}
            >
              Provide &amp; Seek
            </a>
            <a
              href="#benefits"
              className="rr-pubnav__drawer-link"
              onClick={() => setMobileOpen(false)}
            >
              Benefits
            </a>
            <a
              href="#impact"
              className="rr-pubnav__drawer-link"
              onClick={() => setMobileOpen(false)}
            >
              Impact
            </a>
            <div className="rr-pubnav__drawer-actions">
              {isAuthenticated ? (
                <>
                  <Button
                    variant="primary"
                    fullWidth
                    to={dashboardPath}
                    onClick={() => setMobileOpen(false)}
                  >
                    {isAdmin ? 'Admin Console' : 'Open Dashboard'}
                  </Button>
                  <Button variant="outline" fullWidth onClick={handleLogout}>
                    Sign out
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    variant="outline"
                    fullWidth
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                  >
                    Sign in
                  </Button>
                  <Button
                    variant="primary"
                    fullWidth
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                  >
                    Get Started
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
