/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,mdx,ts,vue}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        paper: 'var(--paper)',
        ink: 'var(--ink)',
        pine: 'var(--pine)',
        rust: 'var(--rust)',
      },
    },
  },
}
