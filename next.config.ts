import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  reactStrictMode: true,
  // Pins the workspace root so a worktree with its own lockfile does not make Next guess (audit K28).
  turbopack: { root: path.resolve(__dirname) },
  // The dev server's disk cache served stale CSS after a merge (ADR-0026): every `next dev` compiles from the source.
  experimental: { turbopackFileSystemCacheForDev: false },
};

export default nextConfig;
