import { Link } from 'react-router-dom';
import { Recycle } from 'lucide-react';
import './Logo.css';

export function Logo({ to = '/', showTagline = false, size = 'md' }) {
  return (
    <Link to={to} className={`rr-logo rr-logo--${size}`}>
      <span className="rr-logo__mark" aria-hidden="true">
        <Recycle size={size === 'sm' ? 18 : 20} strokeWidth={2.2} />
      </span>
      <span className="rr-logo__text">
        <span className="rr-logo__name">ReRoute</span>
        {showTagline && (
          <span className="rr-logo__tagline">Waste Less. Create More.</span>
        )}
      </span>
    </Link>
  );
}
