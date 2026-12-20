/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#FAFAFA',
        linen: '#F1F1F1',
        surface: '#FFFFFF',
        ink: '#101828',
        muted: '#6A7282',
        hairline: '#E5E7EB',
        'hairline-strong': '#D1D5DC',
        mybrand: {
          DEFAULT: '#8EB927',
          dark: '#72941F',
          shade: '#617E1A',
          soft: '#EEF5DF',
          tint: '#DDEABE',
          ink: '#2B380C',
        },
        mybolus: {
          DEFAULT: '#1E98A6',
          soft: '#E9F9FA',
        },
        mybasal: {
          soft: '#E5F6F3',
        },
        mycarrot: {
          DEFAULT: '#E86A0F',
          soft: '#FFEDDD',
        },
        myhoney: {
          DEFAULT: '#C89D00',
          soft: '#FFF7D9',
        },
        myhypo: {
          DEFAULT: '#CC463E',
          soft: '#FFE6E4',
        },
        mycarbs: {
          soft: '#FBF3E3',
        },
        teal: {
          brand: '#617E1A',
          hover: '#2B380C',
          soft: '#EEF5DF',
        },
        range: {
          normalText: '#4F6914',
          normalBg: '#EEF5DF',
          lowText: '#9E5805',
          lowBg: '#FFF7D9',
          highText: '#B3362F',
          highBg: '#FFE6E4',
        },
      },
      fontFamily: {
        sans: ['"Nunito Sans"', 'Roboto', 'system-ui', '-apple-system', 'sans-serif'],
        body: ['Roboto', '"Nunito Sans"', 'system-ui', 'sans-serif'],
        mono: ['Roboto', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        xs: '0 1px 2px rgba(16, 24, 40, 0.05)',
        card: '0 2px 8px rgba(16, 24, 40, 0.05)',
        lift: '0 12px 28px rgba(43, 56, 12, 0.10), 0 2px 6px rgba(16, 24, 40, 0.04)',
      },
    },
  },
  plugins: [],
};
