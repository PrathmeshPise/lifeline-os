/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#050B16',
          900: '#0A1324',
          800: '#0F1C34',
          700: '#17294A',
          600: '#223B66',
        },
        emergency: {
          600: '#DC2626',
          500: '#EF4444',
          400: '#F87171',
          100: '#FEE2E2',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
