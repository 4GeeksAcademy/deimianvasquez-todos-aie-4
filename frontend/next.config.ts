import fs from "fs";
import path from "path";
import type { NextConfig } from "next";

// ── Leer NEXT_PUBLIC_API_URL del .env en la raíz del proyecto ──
const rootEnvPath = path.resolve(process.cwd(), "../.env");
if (fs.existsSync(rootEnvPath)) {
  const content = fs.readFileSync(rootEnvPath, "utf-8");
  const match = content.match(/^NEXT_PUBLIC_API_URL=(.+)$/m);
  if (match) {
    process.env.NEXT_PUBLIC_API_URL = match[1];
  }
}

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
