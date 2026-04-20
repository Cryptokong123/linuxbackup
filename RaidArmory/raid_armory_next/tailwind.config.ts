import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#0f0f14",
        surface: "#1a1a24",
        "surface-2": "#22222f",
        border: "#2a2a3a",
        gold: "#c9a84c",
        "gold-light": "#e8c96a",
        "gold-dark": "#a07830",
        rarity: {
          common: "#9e9e9e",
          uncommon: "#4caf50",
          rare: "#2196f3",
          epic: "#9c27b0",
          legendary: "#ff9800",
        },
        faction: {
          "banner-lords": "#1565c0",
          "high-elves": "#00897b",
          "sacred-order": "#f9a825",
          barbarians: "#bf360c",
          "ogryn-tribes": "#558b2f",
          lizardmen: "#2e7d32",
          skinwalkers: "#6d4c41",
          "undead-hordes": "#37474f",
          "dark-elves": "#6a1b9a",
          demonspawn: "#b71c1c",
          "knight-revenant": "#4a148c",
          dwarves: "#e65100",
          shadowkin: "#1a237e",
          "sylvan-watchers": "#1b5e20",
          corrupted: "#880e4f",
          "nyresan-elves": "#0d47a1",
        },
      },
      fontFamily: {
        display: ["Cinzel", "serif"],
        body: ["Inter", "sans-serif"],
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
      },
    },
  },
  plugins: [],
};

export default config;
