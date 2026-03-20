// tailwind.config.js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "../shared/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      screens: {
        'tablet': '768px',
        'desktop': '1024px',
      },
      colors: {
        primary: {
          DEFAULT: '#2563eb', // blue-600
          light: '#3b82f6',   // blue-500
          dark: '#1e40af',    // blue-800
        },
        accent: {
          DEFAULT: '#f59e42', // orange-400
        },
        background: {
          DEFAULT: '#f9fafb', // gray-50
        },
        card: {
          DEFAULT: '#ffffff',
        },
        border: {
          DEFAULT: '#e5e7eb', // gray-200
        },
        success: {
          DEFAULT: '#22c55e', // green-500
        },
        warning: {
          DEFAULT: '#facc15', // yellow-400
        },
        error: {
          DEFAULT: '#ef4444', // red-500
        },
      },
      fontFamily: {
        sans: [
          'Inter',
          'ui-sans-serif',
          'system-ui',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography'),
  ],
};
