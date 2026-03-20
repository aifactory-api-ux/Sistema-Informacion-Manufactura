import React from 'react';

/**
 * ErrorBanner - Displays a prominent error message for API/network errors.
 * Usage: <ErrorBanner message={errorMessage} onClose={optionalHandler} />
 */
interface ErrorBannerProps {
  message: string;
  onClose?: () => void;
  className?: string;
}

const ErrorBanner: React.FC<ErrorBannerProps> = ({ message, onClose, className = '' }) => {
  if (!message) return null;
  return (
    <div
      className={
        `w-full flex items-center justify-between bg-red-100 border border-red-400 text-red-800 px-4 py-3 rounded mb-4 shadow-sm animate-fade-in ${className}`
      }
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
      data-testid="error-banner"
    >
      <div className="flex items-center gap-2">
        <svg
          className="w-5 h-5 text-red-600 flex-shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01" />
        </svg>
        <span className="font-medium">Error:</span>
        <span className="break-words">{message}</span>
      </div>
      {onClose && (
        <button
          type="button"
          className="ml-4 text-red-700 hover:text-red-900 focus:outline-none"
          aria-label="Dismiss error"
          onClick={onClose}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  );
};

export default ErrorBanner;
