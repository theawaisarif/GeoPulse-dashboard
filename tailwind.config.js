/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        base: "#0B0F19",
        surface: "#1F2937",
        surface2: "#161D2B",
        border: "#374151",
        cyan: {
          DEFAULT: "#06B6D4",
          bright: "#00F2FE",
        },
        amber: "#F59E0B",
        crit: "#EF4444",
        safe: "#10B981",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "monospace"],
      },
      boxShadow: {
        glow: "0 0 20px rgba(6,182,212,0.35)",
        glowRed: "0 0 20px rgba(239,68,68,0.35)",
      },
      keyframes: {
        scan: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100%)" },
        },
      },
      animation: {
        scan: "scan 3s linear infinite",
      },
    },
  },
  plugins: [],
};
