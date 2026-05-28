/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        "on-secondary-container": "#dfe3ff",
        "on-tertiary-container": "#9d7b5a",
        "on-primary-fixed-variant": "#39475f",
        "on-tertiary": "#432b10",
        "surface-bright": "#293958",
        "error-container": "#93000a",
        "on-primary-container": "#74829d",
        "surface-dim": "#011230",
        "primary-fixed-dim": "#b9c7e4",
        "surface-container-high": "#192a48",
        "on-primary-fixed": "#0d1c32",
        "inverse-primary": "#515f78",
        "surface-variant": "#253453",
        "background": "#011230",
        "tertiary-container": "#281400",
        "surface-tint": "#b9c7e4",
        "on-background": "#d8e2ff",
        "tertiary-fixed-dim": "#e7bf99",
        "error": "#ffb4ab",
        "on-secondary": "#002682",
        "on-secondary-fixed": "#001452",
        "on-surface": "#d8e2ff",
        "secondary-container": "#0052fe",
        "on-error-container": "#ffdad6",
        "on-tertiary-fixed": "#2b1701",
        "tertiary": "#e7bf99",
        "secondary-fixed-dim": "#b7c4ff",
        "outline-variant": "#44474d",
        "surface-container-lowest": "#000d27",
        "surface": "#011230",
        "on-error": "#690005",
        "tertiary-fixed": "#ffdcbd",
        "on-tertiary-fixed-variant": "#5d4124",
        "secondary": "#b7c4ff",
        "secondary-fixed": "#dde1ff",
        "primary-container": "#0a192f",
        "outline": "#8f9097",
        "on-secondary-fixed-variant": "#0038b6",
        "inverse-surface": "#d8e2ff",
        "surface-container-low": "#091b39",
        "surface-container": "#0e1f3d",
        "inverse-on-surface": "#20304f",
        "surface-container-highest": "#253453",
        "on-surface-variant": "#c5c6cd",
        "primary-fixed": "#d6e3ff",
        "on-primary": "#233148",
        "primary": "#b9c7e4"
      },
      borderRadius: {
        "DEFAULT": "0.25rem",
        "lg": "0.5rem",
        "xl": "0.75rem",
        "full": "9999px"
      },
      spacing: {
        "gutter": "24px",
        "container-max-width": "1440px",
        "margin-desktop": "40px",
        "margin-mobile": "16px",
        "unit": "4px"
      },
      fontFamily: {
        body: ["Geist", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"]
      }
    },
  },
  plugins: [],
}
