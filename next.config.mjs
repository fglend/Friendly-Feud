import createMDX from "@next/mdx";
import process from "process";

/** @type {import("next").NextConfig} */
const nextConfig = {
  pageExtensions: ["js", "jsx", "md", "mdx", "ts", "tsx"],
  // Let phones/tablets on the local network load the dev server by IP (e.g. http://192.168.1.20:3000)
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "172.*.*.*", "*.local"],
};

// In `npm run dev`, the Go backend runs separately on :8080. Proxy its HTTP routes
// (e.g. uploaded logos at /api/rooms/{code}/logo) so relative /api URLs work.
// The WebSocket connects to :8080 directly (see src/lib/utils/websocket.ts).
if (process.env.NODE_ENV !== "production") {
  nextConfig.rewrites = async () => [
    { source: "/api/rooms/:path*", destination: "http://localhost:8080/api/rooms/:path*" },
  ];
}

// https://github.com/vercel/next.js/discussions/57555
if (process.env.NODE_ENV === "production") {
  nextConfig.compiler = {
    removeConsole: true,
  };
}

const withMDX = createMDX({
  extension: /\.(md|mdx)$/,
});

// Merge MDX config with Next.js config
export default withMDX(nextConfig);
