import path from "node:path";
import { fileURLToPath } from "node:url";
import { withPayload } from "@payloadcms/next/withPayload";
import type { NextConfig } from "next";
import { securityHeaders } from "./src/lib/security-headers";

const dirname = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
    // 404 page for unmatched URLs when there are several root layouts (site + admin).
    globalNotFound: true,
    // Tailwind CSS is small; inlining it removes a render-blocking request for first-time visitors.
    inlineCss: true,
  },
  cacheComponents: true,
  poweredByHeader: false,
  async headers() {
    return securityHeaders(process.env.NEXT_PUBLIC_SITE_URL ?? "", process.env.NODE_ENV === "development");
  },
  async redirects() {
    // The site is served on both the apex and the www host, but Payload pins the admin
    // session cookie and CSRF allowlist to NEXT_PUBLIC_SITE_URL (https://www.lwbprojects.org).
    // Requests from the apex host carry an Origin that Payload rejects, so saves return 403
    // and logout hangs. Send every apex request to the canonical www host.
    const canonical = process.env.NEXT_PUBLIC_SITE_URL;
    const apex = canonical?.replace("://www.", "://");
    if (!canonical || !apex || apex === canonical) return [];
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: apex.replace(/^https?:\/\//, "") }],
        destination: `${canonical}/:path*`,
        permanent: true,
      },
    ];
  },
  partialPrefetching: true,
  images: {
    // Serve image files as they are instead of through Vercel's image optimizer:
    // the free plan's optimization allowance ran out (402 Payment Required) and
    // every image broke. Payload already stores resized copies (768px, 1920px),
    // and the site uses those. Remove this line on a paid plan to resize again.
    unoptimized: true,
    // Images uploaded through the Payload media collection.
    // Plus the fixed photos in public/images (donate form, fundraisers header).
    localPatterns: [{ pathname: "/api/media/file/**" }, { pathname: "/images/**" }],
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
