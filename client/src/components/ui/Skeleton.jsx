import './Skeleton.css';

export function Skeleton({ className = '', width, height, circle = false }) {
  const style = {
    ...(width ? { width } : {}),
    ...(height ? { height } : {}),
  };

  return (
    <span
      aria-hidden="true"
      className={`rr-skeleton ${circle ? 'rr-skeleton--circle' : ''} ${className}`}
      style={style}
    />
  );
}
