/** @type {import('next').NextConfig} */
const nextConfig = {
  // Hostinger (and any Node host) needs a self-contained server:
  //   STANDALONE=1 npm run build  ->  .next/standalone/server.js
  // Left off by default so the current Vercel deploy is unaffected.
  ...(process.env.STANDALONE ? { output: 'standalone' } : {}),
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '*.supabase.co', pathname: '/storage/v1/object/public/**' },
    ],
  },
};
export default nextConfig;
