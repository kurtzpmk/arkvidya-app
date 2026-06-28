/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // Cores da marca ARKVIDYA
        // Azul-marinho (fundo / superfícies sólidas) — base #1B3A5C
        navy: {
          50: "#eef3f8",
          100: "#d6e1ec",
          200: "#aec3d8",
          300: "#7e9cba",
          400: "#4e7299",
          500: "#2f5680",
          600: "#24486e",
          700: "#1B3A5C",
          800: "#142c47",
          900: "#0f2236",
        },
        // Laranja/dourado (acento / texto "VIDYA") — base #D4922A
        gold: {
          50: "#fbf3e7",
          100: "#f6e3c6",
          200: "#eecb93",
          300: "#e5b160",
          400: "#dca03d",
          500: "#D4922A",
          600: "#b87c20",
          700: "#94631a",
          800: "#6f4a14",
          900: "#4a310d",
        },
      },
    },
  },
  plugins: [],
};
