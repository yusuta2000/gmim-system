import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  reactStrictMode: true,
  // Pins the workspace root so a worktree with its own lockfile does not make Next guess (audit K28).
  turbopack: { root: path.resolve(__dirname) },
};

export default nextConfig;
