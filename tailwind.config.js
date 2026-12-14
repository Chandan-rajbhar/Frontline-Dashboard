/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        body: ['Barlow', 'system-ui', 'sans-serif'],
        head: ['"Barlow Semi Condensed"', 'Barlow', 'sans-serif'],
      },
      colors: {
        navy: '#0b1f3a',
        navy2: '#142c50',
        navy3: '#17325c',
        gold: '#c9a227',
        goldlt: '#f1d77a',
        page: 'var(--bg)',
        panel: 'var(--panel)',
        ink: 'var(--ink)',
        mute: 'var(--mute)',
        line: 'var(--line)',
      },
    },
  },
  plugins: [],
};
