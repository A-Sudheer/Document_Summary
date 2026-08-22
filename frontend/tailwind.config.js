/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#F6F4EF",
        ink: "#20241F",
        indigo: {
          DEFAULT: "#2F3B63",
          light: "#4C5B8C",
        },
        moss: {
          DEFAULT: "#4C6B4F",
          light: "#7A9A6E",
        },
        rust: "#B5502E",
        line: "#DAD5C6",
      },
      fontFamily: {
        display: ["Fraunces", "serif"],
        body: ["Inter", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      keyframes: {
        scan: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(2400%)" },
        },
      },
      animation: {
        scan: "scan 1.8s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
