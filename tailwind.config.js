const path = require("path");
const projectRoot = __dirname;

/** @type {import('tailwindcss').Config} */
const config = {
  content: [
    path.join(projectRoot, "pages/**/*.{js,ts,jsx,tsx,mdx}"),
    path.join(projectRoot, "components/**/*.{js,ts,jsx,tsx,mdx}"),
    path.join(projectRoot, "app/**/*.{js,ts,jsx,tsx,mdx}"),
    path.join(projectRoot, "lib/**/*.{js,ts,jsx,tsx}"),
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          base: "#0a0a12",
          card: "#13131e",
          hover: "#1a1a28",
          border: "#1e1e30",
        },
        accent: {
          DEFAULT: "#7c3aed",
          hover: "#6d28d9",
          soft: "#7c3aed20",
        },
        text: {
          primary: "#e8e8f0",
          secondary: "#7878a0",
          muted: "#4a4a6a",
        },
        status: {
          success: "#10b981",
          warning: "#f59e0b",
          danger: "#ef4444",
          info: "#3b82f6",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      borderRadius: {
        xl: "12px",
        "2xl": "16px",
      },
    },
  },
  plugins: [],
};

module.exports = config;
