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
        void: 'rgb(var(--kv-obsidian-rgb) / <alpha-value>)',
        bone: 'rgb(var(--kv-bone-rgb) / <alpha-value>)',
        'bone-muted': 'rgb(var(--kv-bone-muted-rgb) / <alpha-value>)',
        paper: 'rgb(var(--kv-paper-rgb) / <alpha-value>)',
        stone: 'rgb(var(--kv-stone-rgb) / <alpha-value>)',
        surface: {
          DEFAULT: 'rgb(var(--kv-surface-rgb) / <alpha-value>)',
          elevated: 'rgb(var(--kv-stone-rgb) / <alpha-value>)',
        },
        ink: {
          DEFAULT: 'rgb(var(--kv-ink-rgb) / <alpha-value>)',
          muted: 'rgb(var(--kv-ink-muted-rgb) / <alpha-value>)',
        },
        obsidian: {
          DEFAULT: 'rgb(var(--kv-obsidian-rgb) / <alpha-value>)',
          card: 'rgb(var(--kv-obsidian-card-rgb) / <alpha-value>)',
        },
        primary: 'rgb(var(--kv-ink-rgb) / <alpha-value>)',
        secondary: 'rgb(var(--kv-ink-muted-rgb) / <alpha-value>)',
        accent: 'rgb(var(--kv-accent-rgb) / <alpha-value>)',
        background: 'rgb(var(--kv-paper-rgb) / <alpha-value>)',
        foreground: 'rgb(var(--kv-ink-rgb) / <alpha-value>)',
        card: 'rgb(var(--kv-paper-rgb) / <alpha-value>)',
        border: 'rgb(var(--kv-border-rgb) / <alpha-value>)',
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
