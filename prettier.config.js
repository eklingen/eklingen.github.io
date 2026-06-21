/** @type {import("prettier").Config} */
export default {
  singleQuote: true,
  semi: false,
  printWidth: 4096,
  plugins: ['prettier-plugin-astro'],
  overrides: [{ files: '*.astro', options: { parser: 'astro' } }],
}
