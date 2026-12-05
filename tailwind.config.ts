import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0A0E13",
        surface: "#12181F",
        surface2: "#182029",
        line: "#232C36",
        text: "#E9EEF3",
        muted: "#7C8898",
        bull: "#3ED9A0",
        bear: "#FF6B6B",
        amber: "#F2B84B",
        accent: "#E63950",
        accent2: "#9F1239",
      },
      fontFamily: {
        display: ["Space Grotesk", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
        body: ["Inter", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "Menlo", "Monaco", "Consolas", "monospace"],
      },
      keyframes: {
        "pulse-beat": {
          "0%, 100%": { height: "4px" },
          "50%": { height: "14px" },
        },
        shimmer: {
          "0%": { backgroundPosition: "200% 0" },
          "100%": { backgroundPosition: "-200% 0" },
        },
      },
      animation: {
        "pulse-beat": "pulse-beat 1.2s ease-in-out infinite",
        shimmer: "shimmer 1.4s infinite",
      },
    },
  },
  plugins: [],
};

export default config;
