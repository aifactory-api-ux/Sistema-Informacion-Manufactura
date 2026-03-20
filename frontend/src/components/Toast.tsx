import React, { useEffect, useRef } from 'react';

/**
 * Toast - Floating notification for success/error/info messages.
 * Usage:
 *   <Toast message="Order created!" type="success" onClose={() => ...} />
 * Props:
 *   - message: string (required)
 *   - type: 'success' | 'error' | 'info' (default: 'info')
 *   - duration: ms before auto-dismiss (default: 4000)
 *   - onClose: () => void (optional, called on close)
 *   - className: string (optional)
 */
interface ToastProps {
  message: string;
  type?: 'success' | 'error' | 'info';
  duration?: number;
  onClose?: () => void;
  className?: string;
}

const typeStyles: Record<string, string> = {
  success: 'bg-green-100 border-green-400 text-green-800',
  error: 'bg-red-100 border-red-400 text-red-800',
  info: 'bg-blue-100 border-blue-400 text-blue-800',
};

const typeIcons: Record<string, JSX.Element> = {
  success: (
    <svg className="w-5 h-5 text-green-600 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 12l2 2 4-4" />
    </svg>
  ),
  error: (
    <svg className="w-5 h-5 text-red-600 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01" />
    </svg>
  ),
  info: (
    <svg className="w-5 h-5 text-blue-600 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 16h.01M12 8v4" />
    </svg>
  ),
};

const Toast: React.FC<ToastProps> = ({
  message,
  type = 'info',
  duration = 4000,
  onClose,
  className = '',
}) => {
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!message) return;
    if (duration > 0) {
      timerRef.current = window.setTimeout(() => {
        if (onClose) onClose();
      }, duration);
    }
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [message, duration, onClose]);

  if (!message) return null;

  return (
    <div
      className={`fixed z-50 top-6 right-6 max-w-xs w-full shadow-lg rounded flex items-center border px-4 py-3 animate-fade-in ${typeStyles[type]} ${className}`}
      role="status"
      aria-live="polite"
      aria-atomic="true"
      data-testid="toast-notification"
    >
      <div className="flex items-center gap-2 flex-1 min-w-0">
        {typeIcons[type]}
        <span className="font-medium truncate" title={message}>{message}</span>
      </div>
      {onClose && (
        <button
          type="button"
          className="ml-3 text-gray-700 hover:text-black focus:outline-none"
          aria-label="Dismiss notification"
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

export default Toast;
