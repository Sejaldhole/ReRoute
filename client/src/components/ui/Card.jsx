import './Card.css';

export function Card({
  children,
  padding = 'md',
  hoverable = false,
  className = '',
  ...props
}) {
  const classes = [
    'rr-card',
    `rr-card--pad-${padding}`,
    hoverable ? 'rr-card--hoverable' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes} {...props}>
      {children}
    </div>
  );
}

export function CardHeader({ children, className = '' }) {
  return <div className={`rr-card__header ${className}`}>{children}</div>;
}

export function CardTitle({ children, className = '' }) {
  return <h3 className={`rr-card__title ${className}`}>{children}</h3>;
}

export function CardDescription({ children, className = '' }) {
  return <p className={`rr-card__description ${className}`}>{children}</p>;
}

export function CardFooter({ children, className = '' }) {
  return <div className={`rr-card__footer ${className}`}>{children}</div>;
}
