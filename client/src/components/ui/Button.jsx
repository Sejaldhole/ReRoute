import { Link } from 'react-router-dom';
import './Button.css';

/**
 * Reusable Button component supporting native button and React Router Link modes.
 */
export function Button({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  leftIcon,
  rightIcon,
  to,
  className = '',
  type = 'button',
  ...props
}) {
  const classes = [
    'rr-btn',
    `rr-btn--${variant}`,
    `rr-btn--${size}`,
    fullWidth ? 'rr-btn--full' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const content = (
    <>
      {leftIcon && <span className="rr-btn__icon">{leftIcon}</span>}
      <span>{children}</span>
      {rightIcon && <span className="rr-btn__icon">{rightIcon}</span>}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {content}
      </Link>
    );
  }

  return (
    <button type={type} className={classes} {...props}>
      {content}
    </button>
  );
}
