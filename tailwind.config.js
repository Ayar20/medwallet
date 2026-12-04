/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Brand greens
        green: {
          DEFAULT: "rgb(var(--color-green) / <alpha-value>)",
          dark:    "rgb(var(--color-green-dark) / <alpha-value>)",
          light:   "rgb(var(--color-green-light) / <alpha-value>)",
          subtle:  "rgb(var(--color-green-subtle) / <alpha-value>)",
          muted:   "rgb(var(--color-green-muted) / <alpha-value>)",
        },
        // Bronze accents
        bronze: {
          DEFAULT: "rgb(var(--color-bronze) / <alpha-value>)",
          light:   "rgb(var(--color-bronze-light) / <alpha-value>)",
          dark:    "rgb(var(--color-bronze-dark) / <alpha-value>)",
          subtle:  "rgb(var(--color-bronze-subtle) / <alpha-value>)",
          muted:   "rgb(var(--color-bronze-muted) / <alpha-value>)",
        },
        // Black surfaces
        black: {
          DEFAULT: "rgb(var(--color-black) / <alpha-value>)",
          rich:    "rgb(var(--color-black-rich) / <alpha-value>)",
          card:    "rgb(var(--color-black-card) / <alpha-value>)",
          elevated:"rgb(var(--color-black-elevated) / <alpha-value>)",
          border:  "rgb(var(--color-black-border) / <alpha-value>)",
        },
        // White text
        white: {
          DEFAULT: "rgb(var(--color-white) / <alpha-value>)",
          off:     "rgb(var(--color-white-off) / <alpha-value>)",
          muted:   "rgb(var(--color-white-muted) / <alpha-value>)",
          subtle:  "rgb(var(--color-white-subtle) / <alpha-value>)",
        },
      },
      minHeight: { tap: "48px" },
      minWidth:  { tap: "48px" },
      fontFamily: {
        sans: ["system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "sans-serif"],
      },
      borderRadius: {
        xl: "0.625rem",
        "2xl": "0.75rem",
        "3xl": "0.875rem",
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4,0,0.6,1) infinite",
        "spin-slow":  "spin 30s linear infinite",
      },
      keyframes: {
        shimmer: {
          "0%":   { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
    },
  },
  plugins: [],
};
