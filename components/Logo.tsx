import React from 'react';

interface LogoProps {
  className?: string;
  showText?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ className = "", showText = true }) => {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {/* 
        This SVG approximates the provided bird silhouette.
        To use the exact uploaded image file:
        1. Place your 'logo.png' in the public folder.
        2. Uncomment the img tag below and remove the svg.
        
        <img src="/logo.png" alt="Elenchus Logo" className="h-8 w-auto object-contain" />
      */}
      <svg
        width="32"
        height="32"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="text-elenchus-green shrink-0"
      >
        <path
          d="M21.5 8.5C20.5 7.5 18.5 7 16 7.5C14.5 5 12.5 3 10 2.5C11 4.5 11.5 6 11.5 7C9.5 7 7.5 7.5 6 9C3.5 11.5 2 15 2 15C5 14 7 13.5 9 14C8 15.5 7.5 16.5 7 17.5C9 17 11 16 12 15C13.5 16.5 15.5 16.5 16.5 16C17 15 16.5 14 16 13.5C17.5 13.5 19.5 12.5 20.5 11.5C21.5 10.5 22 9.5 21.5 8.5Z"
          fill="#206643"
          stroke="#206643"
          strokeWidth="1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      
      {showText && (
        <span className="font-bold text-xl tracking-tight text-elenchus-green">
          ELENCHUS
        </span>
      )}
    </div>
  );
};