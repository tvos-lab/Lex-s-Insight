/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#0f1117",
        card: "#1a1d27",
        "card-hover": "#222633",
        border: "#2a2e3a",
        accent: {
          DEFAULT: "#4f46e5",
          hover: "#6366f1",
          muted: "#3730a3",
        },
        muted: {
          DEFAULT: "#6b7280",
          foreground: "#9ca3af",
        },
        foreground: "#f1f5f9",
        "foreground-muted": "#94a3b8",
        success: "#22c55e",
        danger: "#ef4444",
        warning: "#f59e0b",
      },
      borderColor: {
        DEFAULT: "#2a2e3a",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
    },
  },
  plugins: [require("tailwindcss-animate"), require("@tailwindcss/typography")],
}
