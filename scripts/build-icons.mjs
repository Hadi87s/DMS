// Bundles only the icons the app uses into components/icon/bundle.json, so icons work offline
// (no calls to the Iconify web API). Runs automatically before `dev` and `build`.
//   node scripts/build-icons.mjs
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { getIcons } from '@iconify/utils'

const ROOTS = ['app', 'components', 'core', 'navigation', 'lib']
const SETS = ['lucide']
const re = new RegExp(`\\b(${SETS.join('|')}):([a-z0-9-]+)`, 'g')
const used = new Map(SETS.map(s => [s, new Set()]))

function walk(dir) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f)
    if (statSync(p).isDirectory()) walk(p)
    else if (/\.(tsx?|mjs)$/.test(f)) for (const m of readFileSync(p, 'utf8').matchAll(re)) used.get(m[1]).add(m[2])
  }
}
ROOTS.forEach(walk)

const out = []
for (const [set, names] of used) {
  if (!names.size) continue
  const data = JSON.parse(readFileSync(new URL(`../node_modules/@iconify-json/${set}/icons.json`, import.meta.url)))
  const subset = getIcons(data, [...names])
  if (subset) out.push(subset)
}
writeFileSync('components/icon/bundle.json', JSON.stringify(out))
console.log(`icons: ${out.reduce((n, s) => n + Object.keys(s.icons).length, 0)} bundled`)
