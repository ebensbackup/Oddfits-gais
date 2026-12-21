import React, { useRef, useState } from 'react';

interface Tilt3DProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number; // degrees
  scaleOnHover?: number;
  glare?: boolean;
  glareTone?: 'light' | 'dark';
}

export function Tilt3D({
  children,
  className = '',
  maxTilt = 7,
  scaleOnHover = 1.015,
  glare = true,
  glareTone = 'light',
}: Tilt3DProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState(
    'perspective(1100px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)'
  );
  const [glarePos, setGlarePos] = useState({ x: 50, y: 50, opacity: 0 });
  const [isHovering, setIsHovering] = useState(false);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    const rotateY = (px - 0.5) * 2 * maxTilt;
    const rotateX = (0.5 - py) * 2 * maxTilt;

    setIsHovering(true);
    setTransform(
      `perspective(1100px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(
        2
      )}deg) scale3d(${scaleOnHover}, ${scaleOnHover}, ${scaleOnHover})`
    );
    setGlarePos({
      x: Math.round(px * 100),
      y: Math.round(py * 100),
      opacity: glareTone === 'dark' ? 0.22 : 0.34,
    });
  };

  const handlePointerLeave = () => {
    setIsHovering(false);
    setTransform(
      'perspective(1100px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)'
    );
    setGlarePos((prev) => ({ ...prev, opacity: 0 }));
  };

  return (
    <div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        transform,
        transformStyle: 'preserve-3d',
        transition: isHovering
          ? 'transform 90ms ease-out'
          : 'transform 520ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
      className={`relative will-change-transform ${className}`}
    >
      {children}
      {glare && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300 z-20"
          style={{
            opacity: glarePos.opacity,
            background: `radial-gradient(circle at ${glarePos.x}% ${glarePos.y}%, rgba(255,255,255,0.65) 0%, rgba(255,255,255,0.12) 32%, transparent 65%)`,
            mixBlendMode: glareTone === 'dark' ? 'screen' : 'soft-light',
          }}
        />
      )}
    </div>
  );
}
