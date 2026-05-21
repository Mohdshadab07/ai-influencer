/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#fff0f6",
          100: "#ffe0ed",
          200: "#ffc2db",
          300: "#ff94bd",
          400: "#ff5c96",
          500: "#ff2d78",
          600: "#ff1b6b",
          700: "#e0004e",
          800: "#b80041",
          900: "#990039",
          950: "#5c001f",
        },
        surface: {
          50: "#1a1a2e",
          100: "#16162a",
          200: "#121226",
          300: "#0e0e22",
          400: "#0a0a1e",
          500: "#08081a",
          600: "#060616",
          700: "#040412",
          800: "#02020e",
          900: "#01010a",
        },
      },
      animation: {
        "slide-in": "slideIn 0.3s ease-out",
        "fade-in": "fadeIn 0.4s ease-out",
        "glow": "glow 2s ease-in-out infinite alternate",
      },
      keyframes: {
        slideIn: {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        glow: {
          "0%": { boxShadow: "0 0 20px rgba(255, 27, 107, 0.3)" },
          "100%": { boxShadow: "0 0 40px rgba(255, 27, 107, 0.6)" },
        },
      },
    },
  },
  plugins: [],
};
