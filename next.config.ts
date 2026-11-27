import type { NextConfig } from "next";
import pkg from "./package.json";

const nextConfig: NextConfig = {
  /* config options here */
  // Shown in the website footer (App details)
  env: { NEXT_PUBLIC_APP_VERSION: pkg.version },
  // Development only: let the site be opened through a Cloudflare tunnel (https://xxxx.trycloudflare.com)
  // without "Unauthorized" errors on the live-reload connection. Has no effect on a production build.
  allowedDevOrigins: ["*.trycloudflare.com"],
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
