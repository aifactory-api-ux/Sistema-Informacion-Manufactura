import React from 'react';

/**
 * LoadingSpinner - A centered, accessible spinner for async loading states.
 * Uses Tailwind CSS for animation and color.
 */
const LoadingSpinner: React.FC<{ size?: number; className?: string }> = ({ size = 32, className = '' }) => {
  return (
    <div className={
      `flex items-center justify-center w-full h-full ${className}`
    } role="status" aria-live="polite" aria-busy="true">
      <svg
        className="animate-spin text-blue-700"
        width={size}
        height={size}
        viewBox="0 0 50 50"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <circle
          className="opacity-20"
          cx="25"
          cy="25"
          r="20"
          stroke="currentColor"
          strokeWidth="6"
          fill="none"
        />
        <path
          className="opacity-80"
          fill="currentColor"
          d="M45 25c0-11.046-8.954-20-20-20v6c7.732 0 14 6.268 14 14h6z"
        />
      </svg>
      <span className="sr-only">Loading...</span>
    </div>
  );
};

export default LoadingSpinner;
