import './Badge.css';

export function Badge({ children, variant = 'emerald', className = '' }) {
  return (
    <span className={`rr-badge rr-badge--${variant} ${className}`}>
      {children}
    </span>
  );
}
