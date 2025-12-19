import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primaryText: 'var(--text-primary)',
        secondaryText: 'var(--text-secondary)',
        magenta: 'var(--color-magenta)',
        magentaDark: 'var(--color-magentaDark)'
      },
      
    },
  },
  plugins: [],
}
export default config
