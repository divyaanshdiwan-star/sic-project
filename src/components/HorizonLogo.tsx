import React from 'react';
import { motion } from 'framer-motion';

interface HorizonLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  variant?: 'light' | 'dark';
  layout?: 'horizontal' | 'vertical';
}

export const HorizonLogo = ({
  className = '',
  size = 'md',
  showTagline = false,
  variant = 'light',
}: HorizonLogoProps) => {
  const heightClass = {
    sm: 'h-9',
    md: 'h-12',
    lg: 'h-28',
  }[size];

  const taglineSize = {
    sm: 'text-[7px]',
    md: 'text-[8px]',
    lg: 'text-xs',
  }[size];

  const wireClass =
    variant === 'light'
      ? 'stroke-white/60'
      : 'stroke-current opacity-45';

  const letterFillClass =
    variant === 'light'
      ? 'fill-[#f5f2d8]'
      : 'fill-current';

  const taglineColorClass =
    variant === 'light'
      ? 'text-white/75'
      : 'text-current opacity-75';

  return (
    <motion.div
      className={`inline-flex flex-col items-center select-none ${className}`}
      whileHover={{ scale: 1.04 }}
      transition={{ duration: 0.2 }}
    >
      <svg
        viewBox="0 0 260 155"
        className={`${heightClass} w-auto overflow-visible`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="HORIZON"
      >
        {/* Geodesic Polyhedron Wireframe */}
        <g
          className={wireClass}
          strokeWidth="1.25"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Outer polyhedron silhouette */}
          <polygon points="130,6 164,14 190,42 197,76 184,116 156,140 130,148 96,138 72,112 63,74 73,38 100,14" />

          {/* Upper crown & facets */}
          <polyline points="100,14 130,6 118,32 100,14 82,42 73,38" />
          <polyline points="130,6 148,34 164,14 176,48 190,42" />
          <polyline points="118,32 148,34 176,48 197,76" />
          <polyline points="118,32 82,42 63,74" />

          {/* Mid-upper triangulation */}
          <polyline points="82,42 114,62 118,32 144,58 148,34" />
          <polyline points="148,34 176,48 164,82 144,58 114,62" />
          <polyline points="63,74 92,78 82,42" />
          <polyline points="92,78 114,62 126,88 92,78" />
          <polyline points="144,58 126,88 164,82 197,76" />

          {/* Lower triangulation behind HORIZON */}
          <polyline points="63,74 72,112 92,78 102,114 72,112" />
          <polyline points="102,114 126,88 142,118 102,114" />
          <polyline points="142,118 164,82 184,116 142,118" />
          <polyline points="164,82 197,76" />

          {/* Bottom cap */}
          <polyline points="72,112 96,138 102,114 130,148 142,118 156,140 130,148" />
          <polyline points="142,118 184,116" />
        </g>

        {/* Stylized geometric HORIZON wordmark overlaid across the sphere */}
        <g className={letterFillClass}>
          {/* H (with stencil gap on upper-left stem) */}
          <rect x="26" y="76" width="8.5" height="16" rx="0.5" />
          <rect x="26" y="96" width="8.5" height="22" rx="0.5" />
          <rect x="34.5" y="96" width="12.5" height="7.5" />
          <rect x="47" y="76" width="8.5" height="42" rx="0.5" />

          {/* O (with center dot) */}
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M78 75C66.4 75 58 84 58 97C58 110 66.4 119 78 119C89.6 119 98 110 98 97C98 84 89.6 75 78 75ZM78 83.5C71.5 83.5 66.8 89.2 66.8 97C66.8 104.8 71.5 110.5 78 110.5C84.5 110.5 89.2 104.8 89.2 97C89.2 89.2 84.5 83.5 78 83.5Z"
          />
          <circle cx="78" cy="97" r="3.4" />

          {/* R (with stencil cut) */}
          <path d="M102 76H120C128.2 76 133.5 80.8 133.5 88.2C133.5 94.1 130.1 98.3 124.5 99.8L134.5 118H124.5L115.6 101H110.5V118H102V76ZM110.5 83.8V93.8H119.2C122.8 93.8 125 91.7 125 88.8C125 85.9 122.8 83.8 119.2 83.8H110.5Z" />

          {/* I */}
          <rect x="139" y="76" width="8.5" height="42" rx="0.5" />

          {/* Z */}
          <rect x="152" y="76" width="28" height="8" rx="0.5" />
          <polygon points="171.5,84 180,84 160.5,110 152,110" />
          <rect x="152" y="110" width="28" height="8" rx="0.5" />

          {/* O (with center dot) */}
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M203 75C191.4 75 183 84 183 97C183 110 191.4 119 203 119C214.6 119 223 110 223 97C223 84 214.6 75 203 75ZM203 83.5C196.5 83.5 191.8 89.2 191.8 97C191.8 104.8 196.5 110.5 203 110.5C209.5 110.5 214.2 104.8 214.2 97C214.2 89.2 209.5 83.5 203 83.5Z"
          />
          <circle cx="203" cy="97" r="3.4" />

          {/* N */}
          <rect x="227" y="76" width="8.5" height="42" rx="0.5" />
          <polygon points="227,76 235.5,76 258,118 249.5,118" />
          <rect x="249.5" y="76" width="8.5" height="42" rx="0.5" />
        </g>
      </svg>

      {showTagline && (
        <div className={`${taglineSize} ${taglineColorClass} font-semibold uppercase tracking-[0.22em] -mt-1`}>
          YOUR AI-POWERED CAREER COMPASS
        </div>
      )}
    </motion.div>
  );
};

export default HorizonLogo;
