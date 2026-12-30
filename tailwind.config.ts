import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "#050706",
        glow: "#101A10",
        "card-start": "#0E1410",
        "card-end": "#151F16",
        accent: "#B7FF00",
        "accent-ink": "#101800",
        "ink-primary": "#F4F7F2",
        "ink-secondary": "#A4AEA5",
      },
      fontFamily: {
        sans: ['"Manrope Variable"', "sans-serif"],
      },
      borderRadius: {
        primary: "14px",
        card: "20px",
      },
      maxWidth: {
        app: "430px",
      },
      backgroundImage: {
        "card-surface": "linear-gradient(155deg, #0E1410 0%, #151F16 100%)",
        "top-glow":
          "radial-gradient(ellipse 90% 42% at 50% -6%, #101A10 0%, rgba(16, 26, 16, 0.45) 45%, rgba(5, 7, 6, 0) 78%)",
      },
      boxShadow: {
        glass: "0 16px 40px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.08)",
        accent: "0 8px 24px rgba(183, 255, 0, 0.22)",
      },
    },
  },
  plugins: [],
};

export default config;
