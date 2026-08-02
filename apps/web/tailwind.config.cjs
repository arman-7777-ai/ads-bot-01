const path = require('path');

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    path.join(__dirname, 'app/**/*.{js,ts,jsx,tsx,mdx}'),
    path.join(__dirname, 'components/**/*.{js,ts,jsx,tsx,mdx}'),
    path.join(__dirname, '../../packages/ui-widgets/src/**/*.{js,ts,jsx,tsx}'),
  ],
  theme: {
    extend: {
      colors: {
        pitch: '#050505',
        'pitch-card': 'rgba(18, 18, 22, 0.65)',
        brand: {
          orange: '#FF5A36',
          warm: '#FF7A3D',
          darkOrange: '#D94420',
          pink: '#FF3380',
          glow: 'rgba(255, 90, 54, 0.15)',
        }
      },
      backdropBlur: {
        xs: '4px',
        glass: '8px',
      },
      boxShadow: {
        'orange-glow': '0 0 35px -5px rgba(255, 90, 54, 0.3)',
        'orange-sm': '0 0 15px -3px rgba(255, 90, 54, 0.25)',
        'glass-card': '0 8px 32px 0 rgba(0, 0, 0, 0.5)',
      },
      animation: {
        'pulse-glow': 'pulseGlow 4s ease-in-out infinite',
        'grid-perspective': 'gridMove 20s linear infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { opacity: '0.4', transform: 'scale(1)' },
          '50%': { opacity: '0.7', transform: 'scale(1.05)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        }
      }
    },
  },
  plugins: [],
};
