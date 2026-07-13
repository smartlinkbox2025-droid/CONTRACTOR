import React from 'react';

interface CompanyLogoProps {
  className?: string;
  size?: number; // width and height in px
  customLogoBase64?: string; // If user uploaded custom image
  showText?: boolean;
}

export default function CompanyLogo({
  className = '',
  size = 64,
  customLogoBase64,
  showText = true,
}: CompanyLogoProps) {
  // If the user has uploaded a custom base64 logo in settings, render it!
  if (customLogoBase64 && customLogoBase64.trim() !== '') {
    return (
      <div className={`flex flex-col items-center ${className}`}>
        <img
          src={customLogoBase64}
          alt="Company Logo"
          className="object-contain"
          style={{ width: size, height: size }}
          referrerPolicy="no-referrer"
        />
      </div>
    );
  }

  // Otherwise, render our gorgeous high-fidelity vector representation of the "JSEA CONTRACTORS" logo
  return (
    <div className={`flex flex-col items-center select-none ${className}`}>
      {/* SVG Container representing the EA JS gold square logo */}
      <svg
        width={size}
        height={size}
        viewBox="0 0 300 300"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="text-[#cca43b]"
      >
        {/* Outer Gold Square with a gap at the top and bottom center to match original artistic design */}
        <path
          d="M 120 20 L 20 20 L 20 280 L 220 280 L 220 260"
          stroke="currentColor"
          strokeWidth="16"
          strokeLinecap="square"
        />
        <path
          d="M 180 20 L 280 20 L 280 280 L 240 280"
          stroke="currentColor"
          strokeWidth="16"
          strokeLinecap="square"
        />
        
        {/* Stylized "E" (top left) */}
        <path
          d="M 45 50 L 140 50 M 45 95 L 125 95 M 45 140 L 140 140 M 45 50 L 45 140"
          stroke="currentColor"
          strokeWidth="20"
          strokeLinecap="square"
        />
        
        {/* Stylized "A" (top right) */}
        <path
          d="M 160 140 L 160 50 L 255 50 L 255 140 M 160 95 L 255 95"
          stroke="currentColor"
          strokeWidth="20"
          strokeLinecap="square"
        />
        
        {/* Stylized "J" (bottom left) */}
        <path
          d="M 140 170 L 140 220 C 140 255, 45 255, 45 220 L 45 200"
          stroke="currentColor"
          strokeWidth="20"
          strokeLinecap="square"
          fill="none"
        />
        
        {/* Stylized "S" (bottom right) */}
        <path
          d="M 255 170 L 160 170 L 160 205 L 255 205 L 255 255 L 160 255"
          stroke="currentColor"
          strokeWidth="20"
          strokeLinecap="square"
          fill="none"
        />
      </svg>
      {showText && (
        <span
          className="text-[#cca43b] text-[10px] sm:text-xs font-bold tracking-[0.25em] sm:tracking-[0.35em] mt-2 uppercase font-sans"
          style={{ width: size + 20, textAlign: 'center' }}
        >
          CONTRACTORS
        </span>
      )}
    </div>
  );
}
