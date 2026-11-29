export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // Monochrome surfaces
        bg: "#0A0A0A",
        panel: "#0D0D0D",
        raised: "#111111",
        line: "#262626",
        "line-strong": "#3A3A3A",
        // Text
        ink: "#F5F5F5",
        soft: "#C4C4C4",
        muted: "#8A8A8A",
        dim: "#6A6A6A",
        faint: "#5A5A5A",
        // Single accent
        accent: "#3B82F6",
        "accent-soft": "#60A5FA",
        danger: "#F85149",
      },
      fontFamily: {
        mono: ["'JetBrains Mono'", "monospace"],
        sans: ["'JetBrains Mono'", "monospace"],
      },
    },
  },
  plugins: [],
};
