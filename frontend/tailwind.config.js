/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#FAF9F5',
        ink: '#1E2321',
        pine: {
          50: '#EAF1ED',
          100: '#D2E3DA',
          400: '#3E8670',
          500: '#2F6F5E',
          600: '#265A4C',
          700: '#1E4A3F',
        },
        rust: {
          100: '#F6E1D3',
          500: '#C1440E',
          600: '#A6390B',
        },
        amber: {
          100: '#F5EAD1',
          500: '#C99A2E',
          600: '#A87F22',
        },
        sage: {
          100: '#E4EBE3',
          500: '#7C9A87',
          600: '#638071',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
