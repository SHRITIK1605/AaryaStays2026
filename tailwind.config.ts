import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        clay: "#A8452B",
        pine: "#2E6A5F",
        ink: "#121212",
        mist: "#666E89",
        cream: "#FFFEFC",
        sand: "#F0E9DD",
        footer: "#0D3D35",
        line: "#ECE3D3",
        sage: "#E0E0C4",
        blush: "#E8C8BB",
      },
      fontFamily: {
        display: ["var(--font-fraunces)", "Georgia", "serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        barlow: ["var(--font-barlow)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        nav: "0 4px 6px rgba(168,69,43,0.08)",
        enquire: "0 2px 1px rgba(0,0,0,0.2)",
      },
      keyframes: {
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
      },
      animation: {
        marquee: "marquee 42s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
