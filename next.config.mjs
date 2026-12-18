import path from 'node:path'
import bundleAnalyzer from '@next/bundle-analyzer'
import { fileURLToPath } from 'node:url'
import redirects from './redirects.mjs'

const dirname = path.dirname(fileURLToPath(import.meta.url))

/** Image host entry for the ERP named by ERP_BASE_URL; empty when it is unset or not a valid http(s) address. */
function erpImagePatterns() {
  try {
    const { protocol, hostname, port } = new URL(process.env.ERP_BASE_URL ?? '')
    if (protocol !== 'https:' && protocol !== 'http:') return []
    return [{ protocol: protocol.slice(0, -1), hostname, ...(port && { port }) }]
  } catch {
    return []
  }
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  // A stray package-lock.json in the user's home directory (above this
  // project) makes Next infer that as the workspace root instead of this
  // folder, which sends its page-data collection workers to resolve
  // modules from the wrong path — intermittent "Cannot find module for
  // page" errors on `next build`, a different page each run.
  outputFileTracingRoot: dirname,

  // WordPress served everything with a trailing slash. We do not.
  trailingSlash: false,

  // Next's own trailing-slash redirect runs BEFORE middleware, which would
  // make every legacy link a two-hop chain (`/about-us/` -> `/about-us` ->
  // `/about`). We take it over in src/middleware.ts so legacy URLs resolve in
  // a single 301, and non-legacy URLs still get their slash normalised.
  skipTrailingSlashRedirect: true,

  images: {
    formats: ['image/avif', 'image/webp'],
    // The only remote host is the ERP, which serves event photos for the
    // Events pages. It comes from ERP_BASE_URL (never hard-coded), so staging
    // and production each allow their own ERP. Every other asset the site
    // renders lives in public/images and is listed in src/content/images.ts;
    // anything else reintroducing a remote host needs an entry here.
    remotePatterns: erpImagePatterns(),
  },

  async redirects() {
    return redirects
  },

  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ]
  },
}

// Run `npm run analyze` to open the bundle report; a normal build is untouched.
const withBundleAnalyzer = bundleAnalyzer({ enabled: process.env.ANALYZE === 'true' })

export default withBundleAnalyzer(nextConfig)
