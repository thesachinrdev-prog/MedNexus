/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter"', '"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', 'sans-serif'],
      },
      colors: {
        navy: {
          950: '#090F1C',
          900: '#0F172A',
          800: '#17283B',
          700: '#21364F',
        },
        teal: {
          50: '#F0FDFA',
          100: '#CCFBF1',
          200: '#99F6E4',
          500: '#159B91',
          600: '#147F80',
          700: '#0F6B6C',
        },
        clinical: {
          bg: '#F8FAFC',
          surface: '#F1F6F9',
          ink: '#142B3B',
          muted: '#64748B',
          accent: '#147F80',
          accent2: '#159B91',
          border: '#E5EDF1',
          success: '#159B70',
          warning: '#D99A35',
          danger: '#DC6262',
          info: '#5287C7',
        },
        ice: {
          50: '#EFF6FF',
          100: '#DBEAFE',
        },
        surface: {
          bg: '#F8FAFC',
          card: '#FFFFFF',
          border: '#E5EDF1',
        },
        ink: {
          primary: '#142B3B',
          secondary: '#64748B',
        },
      },
      boxShadow: {
        card: '0 1px 2px 0 rgba(20, 43, 59, 0.03), 0 1px 3px 0 rgba(20, 43, 59, 0.02)',
        'card-hover': '0 8px 24px -6px rgba(20, 43, 59, 0.08), 0 2px 6px -2px rgba(20, 43, 59, 0.03)',
        modal: '0 20px 50px -12px rgba(20, 43, 59, 0.2)',
      },
      animation: {
        'float-slow': 'floatSlow 8s ease-in-out infinite',
        'pulse-soft': 'pulseSoft 6s ease-in-out infinite',
      },
      keyframes: {
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '0.55', transform: 'scale(1)' },
          '50%': { opacity: '0.8', transform: 'scale(1.04)' },
        },
      },
    },
  },
  plugins: [],
};
