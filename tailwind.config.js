/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx}', './components/**/*.{js,jsx}', './lib/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        page: '#F0F6FC',
        brand: {
          50: '#EEF5FF',
          100: '#D9E8FE',
          200: '#B8D4FD',
          300: '#89B7FA',
          400: '#5594F7',
          500: '#1D72F3',
          600: '#155DD6',
          700: '#134AAD',
          800: '#153F8A',
          900: '#16376F',
          DEFAULT: '#1D72F3',
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(16, 42, 84, 0.04), 0 4px 16px rgba(16, 42, 84, 0.06)',
        lift: '0 8px 30px rgba(29, 114, 243, 0.18)',
      },
      fontFamily: {
        sans: ['Inter', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
