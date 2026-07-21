import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Allow Loopback IP 127.0.0.1 for Next.js Webpack HMR / dev server origins
  allowedDevOrigins: ['127.0.0.1', 'localhost'],
};

export default nextConfig;
