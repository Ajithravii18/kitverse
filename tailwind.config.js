/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './client/index.html',
    './client/src/**/*.{js,ts,jsx,tsx}',
  ],
  darkMode: 'class',
  corePlugins: {
    container: false,
  },
  theme: {
    screens: {
      md: '768px',
      lg: '1024px',
    },
    extend: {
      colors: {
        void: '#090d16',
        bone: '#ffffff',
        'lab-white': '#ffffff',
        'figure-black': '#090d16',
        'machine-gray': '#475569',
        'calibration-gray': '#e2e8f0',
        cobalt: '#0099ff',
        surface: {
          DEFAULT: '#ffffff',
          elevated: '#f8fafc',
        },
        primary: '#090d16',
        secondary: '#475569',
        accent: '#0099ff',
        background: '#ffffff',
        foreground: '#090d16',
        card: '#ffffff',
        border: '#e2e8f0',
      },
      fontFamily: {
        sans: ['IBM Plex Sans', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['IBM Plex Sans', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        condensed: ['IBM Plex Sans', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['IBM Plex Sans', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        vitrine: '17.6px',
      },
    },
  },
};
