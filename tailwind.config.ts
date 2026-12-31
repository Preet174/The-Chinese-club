import type { Config } from 'tailwindcss';
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: { extend: { colors: { ink: '#0a0a0a', coal: '#141414', crimson: '#b91c1c', gold: '#d4af37' }, fontFamily: { display: ['Georgia', 'serif'] } } },
  plugins: [],
};
export default config;
