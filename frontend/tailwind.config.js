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
        // Sage palette, with muted pastels as soft extras
        ink: "#2f3227",
        deep: "#434e33",
        accent: "#5a6844",
        mint: "#cfe1b9",
        mist: "#eef1eb",
        panel: "#ffffff",
        // Pastel touch-ups
        sky: { soft: "#e3edf0", DEFAULT: "#b7d1da" },
        linen: "#f9faf8",
        mauve: { soft: "#e1e3e0", DEFAULT: "#697268" },
        steel: "#95a3a4",
        // Deeper and lighter extras
        abyss: "#10110d",
        teal: { deep: "#2d3422", DEFAULT: "#718355", soft: "#e3e8db" },
        aqua: { DEFAULT: "#b5c99a", soft: "#f0f4eb" },
        lagoon: { DEFAULT: "#b7d1da", soft: "#f1f6f8" },
        // Meaning-only status colors
        ok: "#1f8a70",
        warn: "#b45309",
        bad: "#c0392b",
      },
      boxShadow: {
        card: "0 1px 3px rgba(47, 50, 39, 0.07), 0 12px 32px rgba(90, 104, 68, 0.13)",
      },
      backgroundImage: {
        // Use as class "bg-midnight" on any dark section (with light text)
        midnight:
          "radial-gradient(40rem 10rem at 70% 0%, rgba(183, 209, 218, 0.35), transparent 70%), linear-gradient(110deg, #161a11 0%, #2f3227 45%, #434e33 80%, #5a6844 100%)",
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
  plugins: [
    // Site-wide touches, so pages feel less empty without editing components
    ({ addBase, theme }) =>
      addBase({
        header: {
          backgroundImage: theme("backgroundImage.midnight"),
          boxShadow: "0 6px 24px rgba(47, 50, 39, 0.35)",
        },
        // Light header text, leaving anything with its own background (buttons, logo) alone
        "header *:not(header [class^='bg-'], header [class*=' bg-'], header [class^='bg-'] *, header [class*=' bg-'] *)":
          { color: "#f6fbf1 !important" },
        // Header buttons (e.g. Sign in): dark text on solid white, always readable
        "header :is(button, a:not([href='/']), [class*='btn']), header :is(button, a:not([href='/']), [class*='btn']) *":
          { color: "#2f3227 !important" },
        "header :is(button, a:not([href='/']), [class*='btn'])": {
          backgroundColor: "#ffffff !important",
        },
        "header :is(button, a:not([href='/']), [class*='btn']):hover": {
          backgroundColor: "#e9f5db !important",
        },
        body: {
          backgroundColor: "#eef1eb",
          backgroundImage:
            "radial-gradient(70rem 28rem at 50% -5%, rgba(255, 255, 255, 0.6), transparent 70%), radial-gradient(55rem 40rem at 0% 15%, rgba(207, 225, 185, 0.6), transparent 70%), radial-gradient(55rem 40rem at 100% 35%, rgba(183, 209, 218, 0.55), transparent 70%), radial-gradient(40rem 28rem at 85% 100%, rgba(181, 201, 154, 0.35), transparent 70%), linear-gradient(180deg, #eef1eb 0%, #e2e8dd 50%, #d3dfc3 100%)",
          backgroundAttachment: "fixed",
        },
        "::selection": { backgroundColor: "#cfe1b9", color: "#2f3227" },
        ":focus-visible": { outline: "2px solid #718355", outlineOffset: "2px" },
      }),
  ],
};