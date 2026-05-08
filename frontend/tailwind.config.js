/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f4f8ff",
          100: "#e6efff",
          200: "#cadcff",
          300: "#9bbcff",
          400: "#5f8fff",
          500: "#3674ff",
          600: "#2556d9",
          700: "#1f45aa",
        },
      },
      fontFamily: {
        sans: ["Plus Jakarta Sans", "sans-serif"],
      },
      boxShadow: {
        soft: "0 14px 38px rgba(54, 116, 255, 0.14)",
      },
      borderRadius: {
        panel: "28px",
      },
      keyframes: {
        fadeSlide: {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        fadeSlide: "fadeSlide 0.6s ease-out both",
      },
    },
  },
  plugins: [],
};
