/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Small, capped set of output sizes instead of Next's full default
    // matrix — fewer image variants generated/cached per request.
    deviceSizes: [640, 828, 1200],
    imageSizes: [64, 128, 256],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  // Keeps route handlers and server actions on the lean Node runtime
  // footprint rather than bundling the Edge runtime polyfills.
  experimental: {
    serverMinification: true,
  },
};

export default nextConfig;
