import { useEffect, useRef, useState } from 'react';
import './Reveal.css';

export function Reveal({ children, className = '', delay = 0 }) {
  const elementRef = useRef(null);
  const [visible, setVisible] = useState(
    typeof IntersectionObserver === 'undefined'
  );

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return undefined;

    if (typeof IntersectionObserver === 'undefined') {
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(element);
        }
      },
      { threshold: 0.12 }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={elementRef}
      className={`rr-reveal ${visible ? 'rr-reveal--visible' : ''} ${className}`}
      style={{ '--rr-reveal-delay': `${delay}ms` }}
    >
      {children}
    </div>
  );
}
