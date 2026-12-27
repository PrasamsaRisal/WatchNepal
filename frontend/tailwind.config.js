/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
    "./lib/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Purple and ice palette: dark_amethyst / indigo / violet_twilight / frozen_lake
        ink: "#2c0735",
        deep: "#4e148c",
        accent: "#613dc1",
        mint: "#c1ecfd",
        mist: "#eaf9fe",
        panel: "#ffffff",
        // Meaning-only status colors
        ok: "#1f8a70",
        warn: "#b45309",
        bad: "#c0392b",
      },
      boxShadow: {
        card: "0 1px 2px rgba(44, 7, 53, 0.04), 0 8px 24px rgba(78, 20, 140, 0.07)",
      },
      fontFamily: {
        sans: [
          "Inter",
          "Segoe UI",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};