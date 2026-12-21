import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        night: { DEFAULT: '#141B38', deep: '#0C1127', soft: '#1E2850' },
        marble: { DEFAULT: '#E9E6DA', lo: '#DDD8C8' },
        paper: '#F5F3EC',
        ink: { DEFAULT: '#1A1915', soft: '#4A4740' },
        gold: { DEFAULT: '#C7A24B', lite: '#E8CE87', deep: '#8E6F27' },
        kesari: '#E2601B',
        mor: '#16776B',
      },
      fontFamily: {
        serif: ['var(--font-marcellus)', 'Georgia', 'serif'],
        deva: ['var(--font-tiro)', 'Georgia', 'serif'],
        sans: ['var(--font-karla)', 'system-ui', 'sans-serif'],
      },
      borderRadius: { niche: '120px 120px 4px 4px' },
    },
  },
  plugins: [],
};
export default config;
