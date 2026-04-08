import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#534AB7",
          foreground: "#ffffff",
          50: "#f0effe",
          100: "#e2defe",
          200: "#c8c0fc",
          300: "#a99af9",
          400: "#8772f4",
          500: "#6b57ed",
          600: "#534AB7",
          700: "#4a3fa0",
          800: "#3d3482",
          900: "#332d6b",
        },
        feeding: "#534AB7",
        sleep: "#1D9E75",
        diaper: "#D85A30",
        tummy: "#639922",
        medication: "#378ADD",
        growth: "#BA7517",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        card: "16px",
      },
    },
  },
  plugins: [],
};

export default config;
