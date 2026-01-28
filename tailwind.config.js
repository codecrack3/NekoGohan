/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        cream: '#FFF5E6',
        'pale-pink': '#FFE4E1',
        'warm-brown': '#D2691E',
        'sandy-brown': '#F4A460',
        salmon: '#FFA07A',
        'treat-yellow': '#FFD700',
        'playful-pink': '#FF6B9D',
        'light-pink': '#FF8CB4'
      },
      fontFamily: {
        rounded: ['Quicksand', 'Comic Neue', 'Arial', 'sans-serif']
      }
    }
  },
  plugins: []
};
