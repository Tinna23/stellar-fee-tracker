import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        // All /api/* calls from the browser are proxied server-side to the
        // Rust backend — the browser never makes a cross-origin request,
        // so CORS is not an issue in local development.
        source: '/api/:path*',
        destination: `${process.env.BACKEND_URL ?? 'http://localhost:8080'}/:path*`,
      },
    ]
  },
}

export default nextConfig