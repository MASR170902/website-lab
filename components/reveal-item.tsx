'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

interface RevealItemProps {
  children: ReactNode;
  delayMs?: number;
  className?: string;
}

export function RevealItem({ children, delayMs = 0, className = '' }: RevealItemProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      setEntered(true);
      return;
    }

    const node = ref.current;
    if (!node) {
      setEntered(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setEntered(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.05 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: entered ? `${Math.min(delayMs, 200)}ms` : '0ms' }}
      className={`transition-transform duration-300 ease-out motion-reduce:transition-none motion-reduce:transform-none ${
        entered ? 'translate-y-0' : 'translate-y-2'
      } ${className}`}
    >
      {children}
    </div>
  );
}
