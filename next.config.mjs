/** @type {import('next').NextConfig} */
const nextConfig = {
  // keep the embedded MongoDB out of the bundler
  serverExternalPackages: ["mongodb", "mongodb-memory-server"],
};

export default nextConfig;
