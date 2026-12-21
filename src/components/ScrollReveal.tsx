import React, { useEffect, useRef, useState } from 'react';

export type RevealVariant = 'up' | 'left' | 'right' | 'wipe' | 'scale' | 'tilt';

interface ScrollRevealProps {
  children: React.ReactNode;
  variant?: RevealVariant;
  delay?: number;
  duration?: number;
  className?: string;
  threshold?: number;
  once?: boolean;
}

const HIDDEN_STYLES: Record<RevealVariant, React.CSSProperties> = {
  up: {
    opacity: 0,
    transform: 'perspective(1000px) rotateX(6deg) translate3d(0, 28px, 0) scale(0.98)',
  },
  left: {
    opacity: 0,
    transform: 'perspective(1000px) rotateY(8deg) translate3d(-34px, 0, 0)',
  },
  right: {
    opacity: 0,
    transform: 'perspective(1000px) rotateY(-8deg) translate3d(34px, 0, 0)',
  },
  wipe: {
    opacity: 0.25,
    clipPath: 'inset(12% 0% 0% 0% round 24px)',
    transform: 'perspective(1000px) rotateX(6deg) scale(1.04)',
  },
  scale: {
    opacity: 0,
    transform: 'perspective(1000px) scale(0.92) translate3d(0, 18px, 0)',
  },
  tilt: {
    opacity: 0,
    transform: 'perspective(1100px) rotateX(14deg) translate3d(0, 36px, 0) scale(0.95)',
  },
};

const VISIBLE_STYLES: Record<RevealVariant, React.CSSProperties> = {
  up: {
    opacity: 1,
    transform: 'perspective(1000px) rotateX(0deg) translate3d(0, 0, 0) scale(1)',
  },
  left: {
    opacity: 1,
    transform: 'perspective(1000px) rotateY(0deg) translate3d(0, 0, 0)',
  },
  right: {
    opacity: 1,
    transform: 'perspective(1000px) rotateY(0deg) translate3d(0, 0, 0)',
  },
  wipe: {
    opacity: 1,
    clipPath: 'inset(0% 0% 0% 0% round 24px)',
    transform: 'perspective(1000px) rotateX(0deg) scale(1)',
  },
  scale: {
    opacity: 1,
    transform: 'perspective(1000px) scale(1) translate3d(0, 0, 0)',
  },
  tilt: {
    opacity: 1,
    transform: 'perspective(1100px) rotateX(0deg) translate3d(0, 0, 0) scale(1)',
  },
};

export function ScrollReveal({
  children,
  variant = 'up',
  delay = 0,
  duration = 620,
  className = '',
  threshold = 0.04,
  once = true,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            if (once) observer.unobserve(entry.target);
          } else if (!once) {
            setIsVisible(false);
          }
        });
      },
      {
        threshold,
        rootMargin: '0px 0px 45px 0px',
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold, once]);

  const activeStyle: React.CSSProperties = {
    transitionProperty: 'opacity, transform, clip-path',
    transitionDuration: `${duration}ms`,
    transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
    transitionDelay: `${delay}ms`,
    willChange: isVisible ? 'auto' : 'opacity, transform, clip-path',
    ...(isVisible ? VISIBLE_STYLES[variant] : HIDDEN_STYLES[variant]),
  };

  return (
    <div
      ref={ref}
      style={activeStyle}
      data-reveal={isVisible ? 'visible' : 'hidden'}
      className={className}
    >
      {children}
    </div>
  );
}
