import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'system-ui', 'sans-serif'],
        mono: ['Source Code Pro', 'Fira Code', 'JetBrains Mono', 'monospace'],
        serif: ['Instrument Serif', 'Georgia', 'serif'],
      },
      colors: {
        // Premium warm palette
        cream: {
          DEFAULT: '#f8f6f1',
          light: '#fdfcfa',
          dark: '#f3f0e8',
        },
        paper: {
          DEFAULT: '#fffefa',
          warm: '#faf8f3',
          border: '#e8e4db',
          'border-dark': '#d4cfc3',
        },
        ink: {
          DEFAULT: '#2c2c2c',
          secondary: '#5c5c5c',
          muted: '#8c8c8c',
          subtle: '#a8a8a8',
        },
        accent: {
          DEFAULT: '#3b5998',
          hover: '#2d4373',
          light: '#e8eef7',
        },
        code: {
          bg: '#1e1e1e',
          'bg-light': '#2d2d2d',
          keyword: '#c586c0',
          string: '#ce9178',
          number: '#b5cea8',
          comment: '#6a9955',
          function: '#dcdcaa',
        },
        success: '#2e7d5a',
        warning: '#b8860b',
        error: '#c23b22',
      },
      borderRadius: {
        'sm': '2px',
        'DEFAULT': '3px',
        'md': '4px',
        'lg': '6px',
      },
      boxShadow: {
        'xs': '0 1px 2px rgba(0,0,0,0.04)',
        'card': '0 2px 4px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)',
        'card-hover': '0 4px 8px rgba(0,0,0,0.08), 0 2px 4px rgba(0,0,0,0.04)',
        'elevated': '0 8px 16px rgba(0,0,0,0.1), 0 4px 8px rgba(0,0,0,0.06)',
        'inset': 'inset 0 1px 2px rgba(0,0,0,0.06)',
      },
      keyframes: {
        'fade-in': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-in': {
          from: { opacity: '0', transform: 'translateY(12px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'shimmer': {
          '0%': { backgroundPosition: '200% 0' },
          '100%': { backgroundPosition: '-200% 0' },
        },
        'blink': {
          '50%': { opacity: '0' },
        },
        'spin': {
          to: { transform: 'rotate(360deg)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'slide-in': 'slide-in 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'shimmer': 'shimmer 1.5s infinite',
        'blink': 'blink 1s step-end infinite',
        'spin': 'spin 0.8s linear infinite',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};

export default config;
