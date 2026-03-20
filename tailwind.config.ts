import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#08090d",
        veil: "#12141c",
        panel: "#171a23",
        line: "#2a2d36",
        gold: "#f4ca64",
        "gold-deep": "#b8860b",
        ember: "#ff8a3d",
        smoke: "#9ca3af"
      },
      fontFamily: {
        display: ["var(--font-display)"],
        body: ["var(--font-body)"]
      },
      boxShadow: {
        luxe: "0 24px 80px rgba(0, 0, 0, 0.45)",
        glow: "0 0 40px rgba(244, 202, 100, 0.18)"
      },
      backgroundImage: {
        aurora:
          "radial-gradient(circle at top, rgba(244, 202, 100, 0.24), transparent 35%), radial-gradient(circle at 20% 20%, rgba(255, 138, 61, 0.16), transparent 24%), linear-gradient(180deg, rgba(8, 9, 13, 1) 0%, rgba(13, 16, 22, 1) 42%, rgba(6, 7, 10, 1) 100%)"
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" }
        },
        pulseGold: {
          "0%, 100%": { boxShadow: "0 0 0 rgba(244, 202, 100, 0.0)" },
          "50%": { boxShadow: "0 0 36px rgba(244, 202, 100, 0.24)" }
        }
      },
      animation: {
        shimmer: "shimmer 2.4s linear infinite",
        pulseGold: "pulseGold 2.2s ease-in-out infinite"
      }
    }
  },
  plugins: []
};

export default config;
