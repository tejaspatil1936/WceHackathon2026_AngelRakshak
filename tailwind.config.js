

// export default {
//   content: ["./src/**/*.{js,jsx,ts,tsx}"],
//   theme: {
//     extend: {
//       keyframes: {
//         shimmer: {
//           "0%": { transform: "translateX(-100%)" },
//           "100%": { transform: "translateX(100%)" },
//         },
//       },
//       animation: {
//         shimmer: "shimmer 1.5s infinite linear",
//       },
//     },
//   },
//   plugins: [],
// };


export default {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        "surface-container-lowest": "#000000",
        "on-secondary-container": "#d7c8ff",
        "inverse-on-surface": "#55545b",
        "error-dim": "#d53d18",
        "tertiary": "#ff794b",
        "on-tertiary-container": "#2b0700",
        "secondary": "#a88cfb",
        "outline": "#76747b",
        "on-primary": "#64000e",
        "primary-dim": "#ff706f",
        "surface-container-low": "#131319",
        "tertiary-container": "#fa622c",
        "on-secondary-fixed-variant": "#593ca6",
        "surface-container-highest": "#25252d",
        "primary": "#ff8d8a",
        "tertiary-fixed-dim": "#ff7d52",
        "on-primary-fixed-variant": "#60000d",
        "on-surface-variant": "#acaab1",
        "tertiary-dim": "#ff7344",
        "background": "#0e0e13",
        "surface-container": "#19191f",
        "surface-tint": "#ff8d8a",
        "secondary-dim": "#a88cfb",
        "primary-fixed": "#ff7574",
        "on-secondary-fixed": "#3c1989",
        "error": "#ff7351",
        "surface-dim": "#0e0e13",
        "primary-fixed-dim": "#f56364",
        "on-tertiary": "#461000",
        "on-surface": "#f9f5fd",
        "on-error-container": "#ffd2c8",
        "surface-container-high": "#1f1f26",
        "on-secondary": "#260069",
        "secondary-fixed": "#d8caff",
        "secondary-container": "#4f319c",
        "tertiary-fixed": "#ff9471",
        "inverse-surface": "#fcf8ff",
        "on-tertiary-fixed": "#330900",
        "on-background": "#f9f5fd",
        "on-primary-fixed": "#000000",
        "primary-container": "#ff7574",
        "surface-bright": "#2c2b33",
        "secondary-fixed-dim": "#ccbaff",
        "on-primary-container": "#4e0009",
        "error-container": "#b92902",
        "inverse-primary": "#ae3035",
        "surface": "#0e0e13",
        "on-error": "#450900",
        "on-tertiary-fixed-variant": "#6d1d00",
        "surface-variant": "#25252d",
        "outline-variant": "#48474d"
      },
      fontFamily: {
        "headline": ["Plus Jakarta Sans", "sans-serif"],
        "body": ["Inter", "sans-serif"],
        "label": ["Inter", "sans-serif"]
      },
      borderRadius: {
        "DEFAULT": "1rem",
        "lg": "2rem",
        "xl": "3rem",
        "full": "9999px"
      },
      keyframes: {
        shimmer: {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(100%)" },
        },
        fadeIn: {
          "0%": { opacity: 0 },
          "100%": { opacity: 1 },
        },
        zoomInOut: {
          "0%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.2)" },
          "100%": { transform: "scale(1)" },
        },
      },
      animation: {
        shimmer: "shimmer 1.5s infinite linear",
        fadeIn: "fadeIn 1s ease-out",
        zoomInOut: "zoomInOut 3s infinite ease-in-out",
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/container-queries')
  ],
};

