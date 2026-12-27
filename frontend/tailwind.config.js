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
        // Ocean palette, with teal and mauve from the earlier set as soft extras
        ink: "#03045e",
        deep: "#023e8a",
        accent: "#005f93",
        mint: "#caf0f8",
        mist: "#f4fcfe",
        panel: "#ffffff",
        // Pastel touch-ups
        sky: { soft: "#e9f9fc", DEFAULT: "#90e0ef" },
        linen: "#f6fff8",
        mauve: { soft: "#e9e1e4", DEFAULT: "#906b7b" },
        steel: "#a4c3b2",
        // Deep-sea and aqua additions
        abyss: "#001011",
        teal: { deep: "#093a3e", DEFAULT: "#3aafb9", soft: "#d7f0f2" },
        aqua: { DEFAULT: "#64e9ee", soft: "#e0fbfc" },
        lagoon: { DEFAULT: "#97c8eb", soft: "#eaf4fb" },
        // Meaning-only status colors
        ok: "#1f8a70",
        warn: "#b45309",
        bad: "#c0392b",
      },
      boxShadow: {
        card: "0 1px 3px rgba(3, 4, 94, 0.07), 0 12px 32px rgba(0, 119, 182, 0.13)",
      },
      backgroundImage: {
        // Use as class "bg-midnight" on any dark section (with light text)
        midnight:
          "radial-gradient(40rem 10rem at 70% 0%, rgba(100, 233, 238, 0.35), transparent 70%), linear-gradient(110deg, #010113 0%, #03045e 45%, #023e8a 80%, #0077b6 100%)",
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
          boxShadow: "0 6px 24px rgba(3, 4, 94, 0.35)",
        },
        // Light header text, leaving anything with its own background (buttons, logo) alone
        "header *:not(header [class^='bg-'], header [class*=' bg-'], header [class^='bg-'] *, header [class*=' bg-'] *)":
          { color: "#effafd !important" },
        // Header buttons (e.g. Sign in): dark text on solid white, always readable
        "header :is(button, a:not([href='/']), [class*='btn']), header :is(button, a:not([href='/']), [class*='btn']) *":
          { color: "#03045e !important" },
        "header :is(button, a:not([href='/']), [class*='btn'])": {
          backgroundColor: "#ffffff !important",
        },
        "header :is(button, a:not([href='/']), [class*='btn']):hover": {
          backgroundColor: "#caf0f8 !important",
        },
        body: {
          backgroundColor: "#d3eef6",
          backgroundImage:
            "radial-gradient(70rem 28rem at 50% -5%, rgba(255, 255, 255, 0.6), transparent 70%), radial-gradient(55rem 40rem at 0% 15%, rgba(100, 233, 238, 0.45), transparent 70%), radial-gradient(55rem 40rem at 100% 35%, rgba(151, 200, 235, 0.55), transparent 70%), radial-gradient(40rem 28rem at 85% 100%, rgba(233, 225, 228, 0.45), transparent 70%), linear-gradient(180deg, #d3eef6 0%, #bfe3ea 50%, #a6c8f2 100%)",
          backgroundAttachment: "fixed",
        },
        "::selection": { backgroundColor: "#64e9ee", color: "#03045e" },
        ":focus-visible": { outline: "2px solid #3aafb9", outlineOffset: "2px" },
      }),
  ],
};