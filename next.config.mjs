/** @type {import('next').NextConfig} */
const nextConfig = {
  // Required for cPanel: Exports your Next.js app into static HTML/JS files in an /out folder
  output: 'export',
  
  // Required for static exports: Disables Next.js server-side image optimization so images load properly on cPanel
  images: {
    unoptimized: true,
  },
};

export default nextConfig;