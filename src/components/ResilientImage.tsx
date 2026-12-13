import { useEffect, useState } from 'react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  accentHex?: string;
  fallbackTitle?: string;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  accentHex = '#163B70',
  fallbackTitle,
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative flex flex-col items-center justify-center bg-[#F2EFE9] text-[#5C5852] p-6 text-center ${className}`}
      >
        <svg
          width="48"
          height="48"
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
          className="mb-3 opacity-65"
        >
          <path
            d="M17 10H31L29 16C34 20 36 27 33 34C31 38 28 40 24 40C20 40 17 38 15 34C12 27 14 20 19 16L17 10Z"
            stroke={accentHex}
            strokeWidth="1.5"
          />
          <path d="M16 24H32" stroke={accentHex} strokeWidth="1.2" strokeDasharray="3 3" />
        </svg>
        <span className="text-xs font-medium tracking-wide text-[#5C5852]">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      draggable={false}
      referrerPolicy="no-referrer"
      onContextMenu={(e) => e.preventDefault()}
      onDragStart={(e) => e.preventDefault()}
      onError={() => setHasError(true)}
      className={`select-none ${className}`}
    />
  );
}
