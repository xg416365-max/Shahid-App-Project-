import React from 'react';

interface ShahdniLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  className?: string;
}

export const ShahdniLogo: React.FC<ShahdniLogoProps> = ({
  size = 'md',
  showText = true,
  className = '',
}) => {
  const sizeMap = {
    sm: { icon: 28, text: 'text-lg', height: 'h-8' },
    md: { icon: 38, text: 'text-2xl', height: 'h-10' },
    lg: { icon: 54, text: 'text-3xl', height: 'h-14' },
    xl: { icon: 80, text: 'text-5xl', height: 'h-20' },
  };

  const current = sizeMap[size];

  return (
    <div className={`flex items-center gap-2.5 select-none font-bold tracking-tight cursor-pointer ${current.height} ${className}`}>
      {/* Golden Emblem: Crescent + Star + Play Symbol */}
      <svg
        width={current.icon}
        height={current.icon}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 transition-transform duration-300 hover:scale-105"
      >
        <defs>
          <linearGradient id="shahdniGoldGrad" x1="15%" y1="10%" x2="85%" y2="90%">
            <stop offset="0%" stopColor="#fde08b" />
            <stop offset="35%" stopColor="#d4af37" />
            <stop offset="70%" stopColor="#aa7c11" />
            <stop offset="100%" stopColor="#e5c158" />
          </linearGradient>
          <linearGradient id="starGlow" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fff2af" />
            <stop offset="50%" stopColor="#dfb743" />
            <stop offset="100%" stopColor="#986e08" />
          </linearGradient>
          <filter id="goldSheen" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#d4af37" floodOpacity="0.3" />
          </filter>
        </defs>

        {/* Outer Circular Crescent Curve */}
        <path
          d="M50 10 C26 10 10 28 10 52 C10 74 27 90 50 90 C66 90 77 82 82 72 C72 80 58 82 45 78 C28 73 19 58 20 42 C21 28 32 16 47 14 C56 12 66 16 72 22 C67 14 59 10 50 10 Z"
          fill="url(#shahdniGoldGrad)"
          filter="url(#goldSheen)"
        />

        {/* Inner Crescent Swoop */}
        <path
          d="M48 84 C62 84 74 76 78 66 C70 72 58 74 48 70 C36 65 28 54 28 42 C28 34 32 26 38 22 C32 28 30 36 31 44 C33 58 45 68 59 67 C68 66 74 62 76 58 C72 63 64 66 56 65 C48 64 42 58 42 50 C42 45 45 40 49 37 C46 41 45 46 47 50 C49 54 54 56 59 55 C64 54 68 50 69 46 C67 49 63 51 59 50 C56 49 54 46 55 43 C56 40 59 38 62 38 Z"
          fill="url(#shahdniGoldGrad)"
          opacity="0.9"
        />

        {/* Central Golden 5-Point Star */}
        <path
          d="M52 28 L56 39 L68 39 L58 47 L62 58 L52 51 L42 58 L46 47 L36 39 L48 39 Z"
          fill="url(#starGlow)"
          filter="url(#goldSheen)"
        />

        {/* Play Triangle extending dynamically from star */}
        <path
          d="M62 44 L80 54 L62 64 Z"
          fill="url(#shahdniGoldGrad)"
          stroke="#553d04"
          strokeWidth="1"
          strokeLinejoin="round"
        />

        {/* Dynamic decorative swoosh curve under play */}
        <path
          d="M40 76 C55 82 72 75 79 66 C73 70 60 74 48 70 Z"
          fill="url(#shahdniGoldGrad)"
        />
      </svg>

      {/* Typography: "شاهدني" matching the brand font & golden styling */}
      {showText && (
        <div className="flex flex-col justify-center leading-none">
          <div className="flex items-center gap-1">
            <span
              className={`font-black tracking-normal bg-gradient-to-l from-[#d4af37] via-[#f7df8f] to-[#d4af37] bg-clip-text text-transparent drop-shadow-sm font-['Alexandria'] ${current.text}`}
            >
              شاهدني
            </span>
          </div>
          <span className="text-[9px] tracking-[0.25em] text-[#d4af37]/80 uppercase font-sans font-semibold pr-0.5">
            SHAHDNI
          </span>
        </div>
      )}
    </div>
  );
};
