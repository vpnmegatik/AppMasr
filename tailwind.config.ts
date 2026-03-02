import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}'
  ],
  theme: {
    extend: {
      colors: {
        primary: '#E11D48',
        dark: '#0F172A',
        accent: '#F59E0B',
        surface: '#F8FAFC'
      },
      boxShadow: {
        soft: '0 12px 30px -12px rgba(15, 23, 42, 0.35)'
      },
      backgroundImage: {
        mashrabiya:
          'radial-gradient(circle at 10% 20%, rgba(225, 29, 72, 0.18) 0, transparent 45%), radial-gradient(circle at 90% 10%, rgba(245, 158, 11, 0.2) 0, transparent 35%), linear-gradient(160deg, #0F172A 0%, #131E35 70%, #1E293B 100%)'
      }
    }
  },
  plugins: []
};

export default config;
