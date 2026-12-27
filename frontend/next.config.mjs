/** @type {import('next').NextConfig} */
const backendUrl = (process.env.BACKEND_URL || "http://127.0.0.1:8000").replace(
  /\/$/,
  ""
);

const nextConfig = {
  images: {
    unoptimized: true,
  },
  // Proxy to the FastAPI backend (avoids CORS). All check requests from
  // lib/api.js go through /backend-api/* to the FastAPI server.
  async rewrites() {
    return [
      {
        source: "/backend-api/:path*",
        destination: `${backendUrl}/:path*`,
      },
    ];
  },
};

export default nextConfig;