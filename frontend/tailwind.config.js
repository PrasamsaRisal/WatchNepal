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
        // Blue palette: cobalt_blue / twitter_blue / icy_blue / alice_blue
        ink: "#051d40",
        deep: "#0d47a1",
        accent: "#1976d2",
        mint: "#bbdefb",
        mist: "#f4fafe",
        panel: "#ffffff",
        // Meaning-only status colors
        ok: "#1f8a70",
        warn: "#b45309",
        bad: "#c0392b",
      },
      boxShadow: {
        card: "0 1px 2px rgba(5, 29, 64, 0.04), 0 8px 24px rgba(13, 71, 161, 0.07)",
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