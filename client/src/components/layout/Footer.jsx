import { Link } from 'react-router-dom';
import { Logo } from './Logo';
import './Footer.css';

export function Footer() {
  return (
    <footer className="rr-footer">
      <div className="rr-container rr-footer__inner">
        <div className="rr-footer__brand">
          <Logo to="/" showTagline />
          <p className="rr-footer__copy">
            Connecting workshops and businesses with surplus materials to students,
            creators, and organizations ready to build with them.
          </p>
        </div>

        <div className="rr-footer__columns">
          <div className="rr-footer__col">
            <h4 className="rr-footer__heading">Platform</h4>
            <a href="#how-it-works" className="rr-footer__link">
              How It Works
            </a>
            <a href="#capabilities" className="rr-footer__link">
              Provider &amp; Seeker
            </a>
            <a href="#benefits" className="rr-footer__link">
              Circular Impact
            </a>
            <a href="#categories" className="rr-footer__link">
              Material Categories
            </a>
          </div>

          <div className="rr-footer__col">
            <h4 className="rr-footer__heading">App Shell</h4>
            <Link to="/app" className="rr-footer__link">
              User Dashboard
            </Link>
            <Link to="/app/provider" className="rr-footer__link">
              Provider Workspace
            </Link>
            <Link to="/app/seeker" className="rr-footer__link">
              Seeker Workspace
            </Link>
            <Link to="/admin" className="rr-footer__link">
              Admin Console
            </Link>
          </div>

          <div className="rr-footer__col">
            <h4 className="rr-footer__heading">Account</h4>
            <Link to="/login" className="rr-footer__link">
              Sign in
            </Link>
            <Link to="/register" className="rr-footer__link">
              Create Account
            </Link>
          </div>
        </div>
      </div>

      <div className="rr-container rr-footer__bottom">
        <span>© {new Date().getFullYear()} ReRoute — Waste Less. Create More.</span>
        <span>Circular Economy Surplus Material Marketplace</span>
      </div>
    </footer>
  );
}
