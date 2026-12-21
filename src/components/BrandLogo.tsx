import React from 'react';

interface BrandLogoProps {
  variant?: 'white-on-black' | 'white' | 'black';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const WHITE_LOGO_SRC = '/assets/logo-odd-white.png';
const BLACK_LOGO_SRC = '/assets/logo-odd-black.png';

const SIZE_CLASSES: Record<NonNullable<BrandLogoProps['size']>, string> = {
  sm: 'h-6 w-auto',
  md: 'h-9 w-auto',
  lg: 'h-12 w-auto',
  xl: 'h-14 sm:h-20 lg:h-24 w-auto',
};

/**
 * Displays the user's official graffiti brush logo extracted cleanly
 * with true transparent alpha in pure white or obsidian black.
 */
export function BrandLogo({
  variant = 'white',
  size = 'md',
  className = '',
}: BrandLogoProps) {
  const src = variant === 'black' ? BLACK_LOGO_SRC : WHITE_LOGO_SRC;

  const img = (
    <img
      src={src}
      alt="ODD. FITS"
      draggable={false}
      className={`${SIZE_CLASSES[size]} ${className} object-contain select-none pointer-events-none block`}
    />
  );

  if (variant === 'white-on-black') {
    return (
      <span className="inline-flex items-center justify-center bg-[#0D0D0D] px-3 py-1.5 rounded-[12px] border border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]">
        {img}
      </span>
    );
  }

  return img;
}
