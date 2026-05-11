/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './components/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // ─────────────────────────────────────────────
        // LIGHT surface tokens — Soft Lux (unchanged)
        // ─────────────────────────────────────────────
        background: '#FAF6F0',
        surface: '#F4EDE3',
        elevated: '#FFFFFF',
        foreground: '#1F1611',
        'muted-foreground': '#776A5E',
        'subtle-foreground': '#A89580',
        border: '#E5D9C7',
        hairline: '#EFE7D7',
        input: '#E5D9C7',

        // ─────────────────────────────────────────────
        // DARK surface tokens — HeroUI warm olive-charcoal
        // ─────────────────────────────────────────────
        'dark-background': '#1b1b18',
        'dark-surface': '#33322e',
        'dark-elevated': '#2a2926',
        'dark-foreground': '#ececec',
        'dark-muted-foreground': '#a3a299',
        'dark-subtle-foreground': '#7c7b73',
        'dark-border': '#3a3935',
        'dark-hairline': '#2a2926',

        card: {
          DEFAULT: '#FFFFFF',
          foreground: '#1F1611',
        },
        'dark-card': {
          DEFAULT: '#2a2926',
          foreground: '#ececec',
        },

        // ─────────────────────────────────────────────
        // Primary — coral (unchanged)
        // ─────────────────────────────────────────────
        primary: {
          DEFAULT: '#E7625D',
          foreground: '#FFF8F6',
          50: '#FEF1F0',
          100: '#FCDAD8',
          200: '#F8B6B3',
          300: '#F2918D',
          400: '#ED7672',
          500: '#E7625D',
          600: '#CA4842',
          700: '#9F3631',
          800: '#7B2925',
          900: '#5C211E',
          950: '#2F100E',
        },
        coral: {
          DEFAULT: '#E7625D',
          50: '#FEF1F0',
          100: '#FCDAD8',
          200: '#F8B6B3',
          300: '#F2918D',
          400: '#ED7672',
          500: '#E7625D',
          600: '#CA4842',
          700: '#9F3631',
          800: '#7B2925',
          900: '#5C211E',
          950: '#2F100E',
        },
        terracotta: {
          DEFAULT: '#E7625D',
          50: '#FEF1F0',
          100: '#FCDAD8',
          200: '#F8B6B3',
          300: '#F2918D',
          400: '#ED7672',
          500: '#E7625D',
          600: '#CA4842',
          700: '#9F3631',
          800: '#7B2925',
          900: '#5C211E',
          950: '#2F100E',
        },

        ink: {
          DEFAULT: '#120849',
          50: '#EDEBF5',
          100: '#CDC6E5',
          200: '#9F94CC',
          300: '#6E60AD',
          400: '#463988',
          500: '#2A1F6E',
          600: '#1F1660',
          700: '#190F54',
          800: '#150A4D',
          900: '#120849',
          950: '#0A042E',
        },

        secondary: {
          DEFAULT: '#120849',
          foreground: '#EDEBF5',
          50: '#EDEBF5',
          100: '#CDC6E5',
          200: '#9F94CC',
          300: '#6E60AD',
          400: '#463988',
          500: '#2A1F6E',
          600: '#1F1660',
          700: '#190F54',
          800: '#150A4D',
          900: '#120849',
          950: '#0A042E',
        },

        jade: {
          DEFAULT: '#4A7A65',
          50: '#EFF6F2',
          100: '#DCEBE2',
          200: '#BBD6C7',
          300: '#92BBA6',
          400: '#699D85',
          500: '#4A7A65',
          600: '#3A6250',
          700: '#2F4F41',
          800: '#284036',
          900: '#22352D',
          950: '#101D19',
        },

        sand: {
          50: '#FCFAF6',
          100: '#FAF6F0',
          200: '#F4EDE3',
          300: '#EADFCC',
          400: '#D8C5A7',
          500: '#B59E7D',
          600: '#8E795C',
          700: '#6F5D45',
          800: '#534434',
          900: '#3A2F25',
          950: '#1F1611',
        },
        gray: {
          50: '#FCFAF6',
          100: '#FAF6F0',
          200: '#F4EDE3',
          300: '#EADFCC',
          400: '#D8C5A7',
          500: '#B59E7D',
          600: '#8E795C',
          700: '#6F5D45',
          800: '#534434',
          900: '#3A2F25',
        },

        success: {
          DEFAULT: '#4A7A65',
          50: '#EFF6F2',
          500: '#4A7A65',
          800: '#22352D',
        },
        warning: {
          DEFAULT: '#D89A4A',
          50: '#FAEDD8',
          500: '#D89A4A',
          800: '#6E4A1F',
        },
        destructive: {
          DEFAULT: '#CA4842',
          foreground: '#FCDAD8',
          50: '#FCDAD8',
          500: '#CA4842',
          800: '#7B2925',
        },
      },
      fontFamily: {
        display: ['Fraunces_500Medium', 'Georgia', 'serif'],
        'display-bold': ['Fraunces_700Bold', 'Georgia', 'serif'],
        'display-italic': ['Fraunces_500Medium_Italic', 'Georgia', 'serif'],

        sans: ['PlusJakartaSans_400Regular', 'Helvetica', 'sans-serif'],
        normal: ['PlusJakartaSans_400Regular', 'Helvetica', 'sans-serif'],
        medium: ['PlusJakartaSans_500Medium', 'Helvetica', 'sans-serif'],
        semibold: ['PlusJakartaSans_600SemiBold', 'Helvetica', 'sans-serif'],
        bold: ['PlusJakartaSans_700Bold', 'Helvetica', 'sans-serif'],

        mono: ['JetBrainsMono_400Regular', 'Menlo', 'monospace'],
        'mono-medium': ['JetBrainsMono_500Medium', 'Menlo', 'monospace'],
        'mono-bold': ['JetBrainsMono_700Bold', 'Menlo', 'monospace'],

        serif: ['Fraunces_500Medium', 'Georgia', 'serif'],
      },
      letterSpacing: {
        tightest: '-0.04em',
        tighter: '-0.02em',
        wider: '0.08em',
        widest: '0.16em',
      },
      borderRadius: {
        '4xl': '32px',
        '5xl': '40px',
      },
    },
  },
  plugins: [],
};
