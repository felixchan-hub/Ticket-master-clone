/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      keyframes: {
        scan: {
          "0%": { transform: "translateX(-2rem)" },
          "100%": { transform: "translateX(calc(100% + 2rem))" },
        },
      },
      animation: {
        scan: "scan 2.5s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
