import { Badge } from './Badge';
import './PlaceholderCard.css';

export function PlaceholderCard({
  title,
  description,
  icon,
  statusLabel = 'Additional information',
  endpointHint,
  children,
}) {
  return (
    <div className="rr-placeholder">
      <div className="rr-placeholder__top">
        <div className="rr-placeholder__title-wrap">
          {icon && <span className="rr-placeholder__icon">{icon}</span>}
          <h3 className="rr-placeholder__title">{title}</h3>
        </div>
        <Badge variant="neutral">{statusLabel}</Badge>
      </div>
      {description && <p className="rr-placeholder__desc">{description}</p>}
      {children}
      {endpointHint && (
        <div className="rr-placeholder__meta">
          Planned data source: <code>{endpointHint}</code>
        </div>
      )}
    </div>
  );
}
