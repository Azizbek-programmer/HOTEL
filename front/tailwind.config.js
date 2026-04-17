/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        premium: {
          blue: '#1a365d',
          lightBlue: '#2b6cb0',
          hoverBlue: '#3182ce',
          accent: '#d4af37',
          bg: '#f2f5fa',
          textMuted: '#718096',
          textDark: '#2d3748'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'premium': '0 20px 50px rgba(26, 54, 93, 0.4)',
        'premium-card': '0 10px 30px rgba(0,0,0,0.15)',
        'premium-btn': '0 4px 14px rgba(26, 54, 93, 0.3)',
        'premium-btn-hover': '0 6px 20px rgba(26, 54, 93, 0.4)',
      },
      backgroundImage: {
        'split-gradient': 'linear-gradient(135deg, #2b6cb0 0%, #1a365d 100%)',
        'circle-top': 'radial-gradient(circle, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0) 70%)',
        'circle-bottom': 'radial-gradient(circle, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0) 80%)',
        'circle-blue': 'radial-gradient(circle, rgba(43,108,176,0.05) 0%, rgba(43,108,176,0) 70%)',
        'circle-gold': 'radial-gradient(circle, rgba(212,175,55,0.08) 0%, rgba(212,175,55,0) 70%)',
      },
      keyframes: {
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' }
        }
      },
      animation: {
        fadeInUp: 'fadeInUp 1s ease-out'
      }
    },
  },
  plugins: [],
}
