/** @type {import('tailwindcss').Config} */

module.exports = {
  content: [
    "./App.js",
    "./src/**/*.{js,jsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: "#2563EB",
        secondary: "#0F172A",
        accent: "#F59E0B",
        background: "#F8FAFC",
      },
    },
  },
  plugins: [],
};