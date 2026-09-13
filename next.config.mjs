/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  images: {
    unoptimized: true,
  },
  // This tells Next.js to generate folders with index.html files 
  // so LiteSpeed servers can read them natively!
  trailingSlash: true, 
};

export default nextConfig;