/** Static export: `next build` writes plain HTML/CSS/JS to out/ (no server needed). */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
};
export default nextConfig;
