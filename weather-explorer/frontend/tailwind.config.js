/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#101828",
        slate: "#475467",
        accent: "#2563EB",
      },
    },
  },
  plugins: [],
}
