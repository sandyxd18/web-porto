export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "#131313",
        surface: "#1A1A1A",
        "surface-elevated": "#222222",
        "border-hairline": "#333333",
      },
      fontFamily: {
        mono: ["'JetBrains Mono'", "monospace"],
        sans: ["'JetBrains Mono'", "monospace"],
      },
    },
  },
  plugins: [],
};
