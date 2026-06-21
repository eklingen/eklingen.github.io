import js from '@eslint/js'
import eslintConfigPrettier from 'eslint-config-prettier'
import eslintPluginAstro from 'eslint-plugin-astro'
import { defineConfig } from 'eslint/config'
import globals from 'globals'
import tseslint from 'typescript-eslint'

export default defineConfig(
  { ignores: ['dist/', '.astro/', 'node_modules/'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...eslintPluginAstro.configs.recommended,
  {
    // Browser client: WebGL bootstrap, shaders, DOM measuring.
    files: ['src/**/*.{ts,astro}'],
    languageOptions: { globals: { ...globals.browser } },
  },
  {
    // Node tooling: Playwright screenshot scripts. page.evaluate callbacks run
    // in the browser, so both global sets are in play.
    files: ['scripts/**/*.js'],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
  {
    // eslint-plugin-astro only wires the TS sub-parser if it can resolve a bare
    // "@typescript-eslint/parser" from process.cwd() at import time (silent
    // catch on failure). We install the umbrella "typescript-eslint", so under
    // pnpm that bare resolve misses and .astro frontmatter falls back to espree
    // -> false "interface is reserved" in the editor's lintText path. Wire the
    // parser explicitly so frontmatter parses as TS in both CLI and editor.
    files: ['**/*.astro'],
    languageOptions: { parserOptions: { parser: tseslint.parser } },
  },
  // Must come last: disables ESLint formatting rules that conflict with Prettier.
  eslintConfigPrettier,
)
