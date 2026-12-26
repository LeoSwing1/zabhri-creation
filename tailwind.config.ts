import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      // Tailwind's default opacity scale only has multiples of 5, and a class
      // like bg-ink/92 outside it emits NOTHING — no error, no warning, just a
      // transparent element. That cost us a modal with an invisible backdrop.
      // Generating every step means any value works.
      opacity: Object.fromEntries(
        Array.from({ length: 101 }, (_, i) => [String(i), String(i / 100)])
      ),
      colors: {
        // Taken from the brand mark: the wordmark's maroon and the butterfly's pink.
        night: { DEFAULT: '#5E0A26', deep: '#3A0517', soft: '#8E1443' },
        // sampled straight off the logo: the butterfly's crimson and the
        // wordmark's maroon, so type set beside the mark matches it exactly
        brand: { DEFAULT: '#98003E', mark: '#C80850' },
        // Warm bone, not pink. The brand colour earns its weight by being rare.
        marble: { DEFAULT: '#F1ECE4', lo: '#E2DACE' },
        paper: '#FAF7F2',
        ink: { DEFAULT: '#241318', soft: '#6E5B5F' },
        gold: { DEFAULT: '#C7A24B', lite: '#E8CE87', deep: '#8E6F27' },
        kesari: '#C8155C',          // rani pink — the primary action colour
        rani: { DEFAULT: '#C8155C', lite: '#EE6AA0' },
        mor: '#117A5E',             // success / in stock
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
