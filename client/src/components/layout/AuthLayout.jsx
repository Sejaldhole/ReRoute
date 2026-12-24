import { Outlet, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Logo } from './Logo';
import './AuthLayout.css';

export function AuthLayout() {
  return (
    <div className="rr-auth-layout">
      <header className="rr-auth-layout__header">
        <Logo to="/" showTagline />
        <Link to="/" className="rr-auth-layout__back">
          <ArrowLeft size={16} />
          <span>Back to home</span>
        </Link>
      </header>

      <main className="rr-auth-layout__main">
        <Outlet />
      </main>
    </div>
  );
}
