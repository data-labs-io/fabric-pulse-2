/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  reactStrictMode: true,

  // assetPrefix only - container must respond to root paths
  assetPrefix: '/extensions-apps/ipfcompliancedashboardmain23',

  images: {
    domains: ['localhost'],
  },
  serverExternalPackages: ['@prisma/client', 'prisma'],

  //Add API route rewrites to fix absolute path calls
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: '/api/:path*',
      },
    ]
  },
}

module.exports = nextConfig