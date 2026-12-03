/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      screens: {
        xs: '420px',
      },
      colors: {
        campus: {
          navy: '#102B53',
          blue: '#204B83',
          bg: '#F4F7FB',
        },
      },
    },
  },
  plugins: [],
};
