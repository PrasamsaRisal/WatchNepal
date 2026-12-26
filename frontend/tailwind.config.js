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
        // Color Hunt palette: 131b2b / 2f4a63 / 5b91a3 / cfeae0
        ink: "#131b2b",
        deep: "#2f4a63",
        accent: "#5b91a3",
        mint: "#cfeae0",
        mist: "#f2f8f5",
        panel: "#ffffff",
        // Meaning-only status colors
        ok: "#1f8a70",
        warn: "#b45309",
        bad: "#c0392b",
      },
      boxShadow: {
        card: "0 1px 2px rgba(19, 27, 43, 0.04), 0 8px 24px rgba(47, 74, 99, 0.07)",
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
