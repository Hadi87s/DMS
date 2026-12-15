import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'

// eslint-config-next 16 ships flat configs, so they're imported directly (the template's
// FlatCompat bridge crashed on load).
const eslintConfig = [
  ...nextVitals,
  ...nextTs,
  {
    // React Compiler-oriented rules: they flag working patterns used here on purpose (syncing URL
    // params into state, resetting a page number when rows change, reading the clock for a greeting,
    // pointer-tracking refs in the X-ray viewer). Kept visible as warnings, not build blockers.
    rules: { 'react-hooks/set-state-in-effect': 'warn', 'react-hooks/refs': 'warn', 'react-hooks/purity': 'warn' }
  },
  { ignores: ['.next/**', '.netlify/**', 'node_modules/**', 'out/**', 'public/**', 'next-env.d.ts', 'scripts/**/*.mjs', 'db/migrations/**'] }
]

export default eslintConfig
