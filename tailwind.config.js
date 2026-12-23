import { heroui } from '@heroui/theme'

/**
 * MindGrid design tokens.
 * - `ink` / `pastel.*` are brand colors used by the landing (not semantic HeroUI roles).
 * - `primary` is the indigo accent, `default` the neutral (violet-tinted) scale.
 */
const primary = {
  50: '#F2F0FF',
  100: '#E4E1FF',
  200: '#D3CEFF',
  300: '#B7AEFF',
  400: '#8F84FF',
  500: '#4A3AFF',
  600: '#3526DB',
  700: '#2E20C7',
  800: '#231799',
  900: '#1A116F',
}

const neutralLight = {
  50: '#F7F7FB',
  100: '#EFEFF6',
  200: '#E9E9F1',
  300: '#D5D5E2',
  400: '#B0B0C4',
  500: '#8A8AA0',
  600: '#62627A',
  700: '#4A4A60',
  800: '#33334A',
  900: '#1B1B2F',
}

const neutralDark = {
  50: '#18182B',
  100: '#202036',
  200: '#2B2B45',
  300: '#3A3A58',
  400: '#5A5A78',
  500: '#8585A0',
  600: '#A8A8BE',
  700: '#C6C6D6',
  800: '#E2E2EC',
  900: '#F4F4F9',
}

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-sans)'],
        mono: ['var(--font-mono)'],
        kanit: ['var(--font-kanit)'],
      },
      colors: {
        ink: '#1B1B2F',
        pastel: {
          yellow: '#FFE15A',
          butter: '#FFE98A',
          pink: '#FFB3D1',
          mint: '#9BEBC4',
          sky: '#A9D8FF',
          peach: '#FFC48F',
          lilac: '#D4C2FF',
          lime: '#D5F07A',
          coral: '#FFB0A6',
        },
      },
      gridTemplateColumns: {
        cards: 'repeat(auto-fit, minmax(290px, 1fr))',
      },
    },
  },
  darkMode: 'class',
  plugins: [
    heroui({
      layout: {
        radius: { small: '10px', medium: '14px', large: '16px' },
        borderWidth: { small: '1px', medium: '2px', large: '3px' },
      },
      themes: {
        light: {
          colors: {
            background: '#FFFFFF',
            foreground: '#1B1B2F',
            divider: '#E9E9F1',
            focus: '#8F84FF',
            primary: {
              ...primary,
              DEFAULT: primary[500],
              foreground: '#FFFFFF',
            },
            default: {
              ...neutralLight,
              DEFAULT: neutralLight[300],
              foreground: neutralLight[900],
            },
            content1: { DEFAULT: '#FFFFFF', foreground: '#1B1B2F' },
            content2: { DEFAULT: '#F7F7FB', foreground: '#1B1B2F' },
            content3: { DEFAULT: '#EFEFF6', foreground: '#1B1B2F' },
            content4: { DEFAULT: '#E9E9F1', foreground: '#1B1B2F' },
          },
        },
        dark: {
          colors: {
            background: '#11111F',
            foreground: '#F4F4F9',
            divider: '#2B2B45',
            focus: '#8F84FF',
            primary: { ...primary, DEFAULT: '#6457FF', foreground: '#FFFFFF' },
            default: {
              ...neutralDark,
              DEFAULT: neutralDark[300],
              foreground: neutralDark[900],
            },
            content1: { DEFAULT: '#1A1A2E', foreground: '#F4F4F9' },
            content2: { DEFAULT: '#222238', foreground: '#F4F4F9' },
            content3: { DEFAULT: '#2B2B45', foreground: '#F4F4F9' },
            content4: { DEFAULT: '#34344F', foreground: '#F4F4F9' },
          },
        },
      },
    }),
  ],
}
