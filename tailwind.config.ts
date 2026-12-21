import type { Config } from 'tailwindcss';
import { brandPalette } from './src/styles/brandPalette';

/**
 * Tailwind v3 configuration.
 *
 * Coexistence notes (MUI + Emotion + SCSS modules already power this app):
 * - `preflight` is DISABLED so Tailwind's global reset does not restyle the
 *   existing MUI and SCSS UI. shadcn/ui components only need the CSS variables
 *   and a handful of base tokens, which we define in src/styles/globals.css.
 * - dark mode is keyed on `[data-theme="dark"]` on <html>, not on the old
 *   `.theme-dark` wrapper class, so portals (dialogs, popovers) follow it too.
 *   Not live yet: pages/_document.tsx fixes data-theme to "light", and the
 *   dark token values in globals.css are placeholders.
 */
const config: Config = {
  darkMode: ['selector', '[data-theme="dark"]'],
  content: ['./pages/**/*.{ts,tsx}', './src/**/*.{ts,tsx}'],
  corePlugins: {
    preflight: false,
  },
  theme: {
    // Same widths as the SCSS mixins in src/theme/_theme.scss: smTabletView, mdTabletView, lgLaptopView, xlDesktopView.
    // Replaces Tailwind's defaults, so there is no 2xl breakpoint.
    screens: {
      sm: '481px',
      md: '768px',
      lg: '980px',
      xl: '1200px',
    },
    // Replaces Tailwind's default sizes with the webapp's scale
    // (themeProperties.fontSizes and the color and type guide).
    // Each size sets its own line height and weight; font-medium etc. still override the weight.
    fontSize: {
      // 10px: short labels and tags only (a badge, a count).
      // Never for sentences or text people must read to act. Use text-xs (12px) or larger.
      xxs: ['10px', { lineHeight: '14px', fontWeight: '400' }],
      xs: ['12px', { lineHeight: '16px', fontWeight: '400' }],
      sm: ['14px', { lineHeight: '20px', fontWeight: '400' }], // body text
      base: ['16px', { lineHeight: '24px', fontWeight: '400' }],
      lg: ['18px', { lineHeight: '26px', fontWeight: '400' }],
      xl: ['22px', { lineHeight: '28px', fontWeight: '600' }],
      '2xl': ['26px', { lineHeight: '32px', fontWeight: '600' }],
      '3xl': ['36px', { lineHeight: '40px', fontWeight: '700' }],
      '4xl': ['48px', { lineHeight: '52px', fontWeight: '700' }],
    },
    container: {
      center: true,
      padding: '2rem',
      screens: {
        '2xl': '1400px',
      },
    },
    extend: {
      fontFamily: {
        // The tenant's font, set by getGlobalStyles() in src/theme/theme.ts.
        // Defaults to the system font stack when a tenant has no font.
        sans: ['var(--primary-font-family)', 'system-ui', 'sans-serif'],
      },
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        // Brand palette, for charts and illustrations. Roles first. See src/styles/brandPalette.ts.
        brand: brandPalette,
        // Status: bg-success-soft text-success-foreground, with bg-success for the dot.
        success: {
          DEFAULT: 'hsl(var(--success))',
          soft: 'hsl(var(--success-soft))',
          foreground: 'hsl(var(--success-foreground))',
        },
        warning: {
          DEFAULT: 'hsl(var(--warning))',
          soft: 'hsl(var(--warning-soft))',
          foreground: 'hsl(var(--warning-foreground))',
        },
        danger: {
          DEFAULT: 'hsl(var(--danger))',
          soft: 'hsl(var(--danger-soft))',
          foreground: 'hsl(var(--danger-foreground))',
        },
        info: {
          DEFAULT: 'hsl(var(--info))',
          soft: 'hsl(var(--info-soft))',
          foreground: 'hsl(var(--info-foreground))',
        },
      },
      // Same order as MUI's z-index, so shadcn overlays and MUI overlays can be open together.
      zIndex: {
        modal: '1300',
        popover: '1400',
        toast: '1450',
        tooltip: '1500',
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      keyframes: {
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};

export default config;
