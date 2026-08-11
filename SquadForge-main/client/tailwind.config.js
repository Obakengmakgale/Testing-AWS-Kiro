/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#00216e',
          dark: '#001550',
          container: '#0033a0',
          light: '#e8edf8',
          tint: '#f0f4ff',
        },
        green: {
          squad: '#006d2f',
          light: '#72fa92',
          bg: '#e8f5ee',
        },
        gold: {
          DEFAULT: '#db9f00',
          bg: '#fdf6e0',
        },
        error: {
          DEFAULT: '#ba1a1a',
          bg: '#fde8e8',
        },
        surface: {
          DEFAULT: '#f8f9ff',
          card: '#ffffff',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Hanken Grotesk', 'Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      borderRadius: {
        input: '4px',
        card: '8px',
      },
    },
  },
  plugins: [],
};
