import { useRef, useEffect, useState } from 'react';

export function ScrollReveal({ children, direction = 'up', delay = 0, className = '' }) {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const roundedDelay = Math.round(delay / 100) * 100;
  const delayClass = roundedDelay > 0 ? `reveal-delay-${Math.min(roundedDelay, 500)}` : '';

  return (
    <div
      ref={ref}
      className={`reveal reveal-${direction} ${delayClass} ${isVisible ? 'visible' : ''} ${className}`}
    >
      {children}
    </div>
  );
}
