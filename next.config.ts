import path from "node:path";
import { fileURLToPath } from "node:url";
import { withPayload } from "@payloadcms/next/withPayload";
import type { NextConfig } from "next";

const dirname = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
    // 404 page for unmatched URLs when there are several root layouts (site + admin).
    globalNotFound: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Images uploaded through the Payload media collection.
    localPatterns: [{ pathname: "/api/media/file/**" }],
    // YouTube thumbnails for the documentaries section.
    remotePatterns: [{ protocol: "https", hostname: "i.ytimg.com", pathname: "/vi/**" }],
  },
  turbopack: {
    root: path.resolve(dirname),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withPayload(nextConfig, { devBundleServerPackages: false });
