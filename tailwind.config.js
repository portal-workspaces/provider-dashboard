/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        clinical: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e3a5f',
          900: '#0f2440',
          950: '#091528',
        },
        accent: {
          teal: '#0d9488',
          green: '#16a34a',
          amber: '#d97706',
          red: '#dc2626',
        },
        surface: {
          primary: '#ffffff',
          secondary: '#f8fafc',
          tertiary: '#f1f5f9',
          border: '#e2e8f0',
        },
        status: {
          scheduled: '#3b82f6',
          'in-progress': '#d97706',
          completed: '#16a34a',
          cancelled: '#6b7280',
          urgent: '#dc2626',
          stat: '#7c3aed',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      boxShadow: {
        clinical: '0 1px 3px 0 rgb(15 36 64 / 0.1), 0 1px 2px -1px rgb(15 36 64 / 0.1)',
        'clinical-md': '0 4px 6px -1px rgb(15 36 64 / 0.1), 0 2px 4px -2px rgb(15 36 64 / 0.1)',
      },
    },
  },
  plugins: [],
};
