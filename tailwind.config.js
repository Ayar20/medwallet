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
          DEFAULT: "#059669",
          dark:    "#047857",
          light:   "#10B981",
          subtle:  "#064E3B",
          muted:   "#065F46",
        },
        // Bronze accents
        bronze: {
          DEFAULT: "#B87333",
          light:   "#D4956A",
          dark:    "#8B5E1A",
          subtle:  "#2C1A09",
          muted:   "#7C4F22",
        },
        // Black surfaces
        black: {
          DEFAULT: "#000000",
          rich:    "#0A0A0A",
          card:    "#111111",
          elevated:"#1C1C1C",
          border:  "#262626",
        },
        // White text
        white: {
          DEFAULT: "#FFFFFF",
          off:     "#E5E5E5",
          muted:   "#A3A3A3",
          subtle:  "#737373",
        },
      },
      minHeight: { tap: "48px" },
      minWidth:  { tap: "48px" },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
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
