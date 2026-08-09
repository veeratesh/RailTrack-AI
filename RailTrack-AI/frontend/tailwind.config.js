/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        app: "#0d1526",
        panel: "#141d33",
        panel2: "#182342",
        card: "#182342",
        border: "#25314e",
        bordersoft: "#1e2944",
        hi: "#eef2fb",
        mid: "#a9b4cc",
        dim: "#7986a3",
        accent: "#2199e8",
        accenthi: "#4db3ff",
      },
    },
  },
  plugins: [],
};
