import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        background: "#0A0A0A",
        surface: "#121212",
        "surface-hover": "#1A1A1A",
        border: "#2A2A2A",
        "border-hover": "#3A3A3A",
        muted: "#8B8B8B",
        "muted-foreground": "#71717A",
        primary: "#5E6AD2",
        "primary-hover": "#6B7DE8",
        success: "#46AD4D",
        warning: "#F59E0B",
        error: "#EF4444",
      },
      fontFamily: {
        sans: [
          "Inter",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};
export default config;
