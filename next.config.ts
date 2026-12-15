import type { NextConfig } from 'next'

// Frontend and API are one Next.js app: API routes live in app/api, so no rewrite to an
// external backend is needed (the template's /api proxy was removed).
const nextConfig: NextConfig = {
  reactStrictMode: false,
  // Pin Turbopack's workspace root to this project so PostCSS/Tailwind v4 plugins
  // resolve from THIS app's node_modules (avoids picking a parent lockfile's root).
  turbopack: {
    root: __dirname
  },
  poweredByHeader: false,
  serverExternalPackages: ['postgres']
}

export default nextConfig
