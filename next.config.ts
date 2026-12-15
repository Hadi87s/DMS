import type { NextConfig } from 'next'
import { baseURL } from './core/configs/clientConfig'

const nextConfig: NextConfig = {
  reactStrictMode: false,
  // Pin Turbopack's workspace root to this project so PostCSS/Tailwind v4 plugins
  // resolve from THIS app's node_modules (avoids picking a parent lockfile's root).
  turbopack: {
    root: __dirname
  },
  images: {
    domains: ['images.unsplash.com', 'source.unsplash.com']
  },
  async rewrites() {
    return [
      {
        source: `${baseURL}/:api_path*`,
        destination: `${process.env.NEXT_PUBLIC_URL}/:api_path*`
      }
    ]
  }
}

export default nextConfig
