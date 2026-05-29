import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Outfit", "sans-serif"],
        serif: ["DM Serif Display", "serif"],
        mono: ["DM Mono", "monospace"],
      },
      colors: {
        bg: {
          DEFAULT: "#0a0b0f",
          1: "#0f1117",
          2: "#14161e",
          3: "#1a1d28",
        },
        surface: {
          DEFAULT: "#1e2133",
          2: "#252840",
        },
        border: {
          DEFAULT: "#2a2e45",
          2: "#353a58",
        },
        text: {
          DEFAULT: "#e8eaf6",
          2: "#9ba3c7",
          3: "#5c6490",
        },
        accent: {
          DEFAULT: "#6c6fff",
          2: "#8b8eff",
        },
      },
    },
  },
  plugins: [],
} satisfies Config;
