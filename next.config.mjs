/** @type {import('next').NextConfig} */
const nextConfig = {
  // output: 'export', // <-- Commented out to fix the build error and allow dynamic routes
  images: {
    unoptimized: true,
  },
  // This tells Next.js to generate folders with index.html files 
  // so LiteSpeed servers can read them natively!
  trailingSlash: true, 
};

export default nextConfig;