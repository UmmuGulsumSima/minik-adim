/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#F7F3EC',
        surface: '#FFFCF7',
        ink: '#17181C',
        muted: '#6E6A63',
        line: '#E7DED1',
        moss: { DEFAULT: '#2F5D50', soft: '#E3EDE7', deep: '#20423A' },
        amber: { DEFAULT: '#C9781F', soft: '#F8EAD5' },
        clay: { DEFAULT: '#B4483C', soft: '#F7E2DE' },
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      borderRadius: {
        '4xl': '1.75rem',
      },
      keyframes: {
        'pop-in': {
          '0%': { transform: 'scale(0.96)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        'slide-up': {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
      animation: {
        'pop-in': 'pop-in 180ms ease-out both',
        'slide-up': 'slide-up 220ms ease-out both',
      },
    },
  },
  plugins: [],
}
