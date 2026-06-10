/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        bg: '#080b14',
        surface: '#0d1120',
        surface2: '#121828',
        border: '#1c2236',
        border2: '#252e48',
        accent: '#4f8eff',
        green: '#22d38a',
        amber: '#f5a623',
        red: '#ff4f6e',
        purple: '#a855f7',
        muted: '#4a5470',
        muted2: '#7880a0',
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
        display: ['Bebas Neue', 'sans-serif'],
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
      },
      animation: {
        'flash-amber': 'flashAmber 0.3s ease',
        'flash-green': 'flashGreen 0.3s ease',
        'frame-in': 'frameIn 0.2s ease',
      },
      keyframes: {
        flashAmber: {
          '0%': { backgroundColor: 'rgba(245,166,35,0.2)', transform: 'scale(1.04)' },
          '100%': { backgroundColor: 'transparent', transform: 'scale(1)' },
        },
        flashGreen: {
          '0%': { backgroundColor: 'rgba(34,211,138,0.2)', transform: 'scale(1.04)' },
          '100%': { backgroundColor: 'transparent', transform: 'scale(1)' },
        },
        frameIn: {
          from: { transform: 'translateY(-8px)', opacity: '0' },
          to: { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
