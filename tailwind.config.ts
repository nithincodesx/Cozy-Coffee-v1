import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./hooks/**/*.{ts,tsx}",
    "./features/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        // rgb(var() / <alpha-value>) lets Tailwind compose bg-cream/20 etc.
        // while still reading from CSS variables that swap in dark mode
        espresso: "rgb(var(--color-espresso) / <alpha-value>)",
        roast:    "rgb(var(--color-roast) / <alpha-value>)",
        crema:    "rgb(var(--color-crema) / <alpha-value>)",
        cream:    "rgb(var(--color-cream) / <alpha-value>)",
        milk:     "rgb(var(--color-milk) / <alpha-value>)",
        sage:     "rgb(var(--color-sage) / <alpha-value>)",
        berry:    "rgb(var(--color-berry) / <alpha-value>)",
        ink:      "rgb(var(--color-ink) / <alpha-value>)",
        muted:    "rgb(var(--color-muted) / <alpha-value>)",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Inter", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Georgia", "serif"]
      },
      boxShadow: {
        soft: "0 18px 50px rgb(34 23 19 / 0.12)"
      }
    }
  },
  plugins: []
};

export default config;

