/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#0057D8',
          50: '#eef6ff',
          100: '#d9eaff',
          200: '#bcdcff',
          300: '#8ec6ff',
          400: '#59a6ff',
          500: '#3386fc',
          600: '#0057D8',
          700: '#0044ad',
          800: '#003a8f',
          900: '#013175',
          950: '#011f4c',
        },
        ink: {
          DEFAULT: '#000000',
          soft: '#0a0a0a',
          50: '#f7f7f7',
          100: '#ededed',
          200: '#d8d8d8',
          300: '#b8b8b8',
          400: '#909090',
          500: '#6b6b6b',
          600: '#4a4a4a',
          700: '#2f2f2f',
          800: '#1a1a1a',
          900: '#0a0a0a',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Montserrat', 'Inter', 'system-ui', 'sans-serif'],
      },
      maxWidth: {
        editorial: '720px',
        portal: '1240px',
      },
      typography: {
        DEFAULT: {
          css: {
            maxWidth: 'none',
          },
        },
      },
    },
  },
  plugins: [],
};
