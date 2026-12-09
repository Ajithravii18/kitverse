/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './client/index.html',
    './client/src/**/*.{js,ts,jsx,tsx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        void: '#090d16',
        bone: '#ffffff',
        'lab-white': '#ffffff',
        'figure-black': '#090d16',
        'machine-gray': '#475569',
        'calibration-gray': '#e2e8f0',
        'cobalt': '#0099ff',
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
        sans: ['Space Grotesk', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Barlow Condensed', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        condensed: ['Barlow Condensed', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['Space Grotesk', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        hardbop: ['Barlow Condensed', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        'heading-now': ['Barlow Condensed', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        'headline-md': ['Barlow Condensed', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        'headline-sm': ['Barlow Condensed', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        'headline-lg': ['Barlow Condensed', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        'title-editorial': ['Barlow Condensed', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        vitrine: '17.6px',
      },
    },
  },
};
