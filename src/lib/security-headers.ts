/**
 * HTTP security headers (spec §5.3 and §7), applied from next.config.ts.
 *
 * The CSP allows inline scripts because Next.js streams its page data in
 * inline <script> tags. The alternative, per-request nonces, would make every
 * page render on demand instead of being prerendered. Everything else is
 * locked to this site plus the services we use: Paystack (payments), YouTube
 * (documentaries) and the optional analytics providers.
 */

const PAYSTACK = ["https://js.paystack.co", "https://checkout.paystack.com", "https://api.paystack.co"];
const ANALYTICS_SCRIPTS = ["https://plausible.io", "https://www.googletagmanager.com"];
const ANALYTICS_CONNECT = ["https://plausible.io", "https://*.google-analytics.com", "https://*.analytics.google.com"];

function contentSecurityPolicy({ dev, https }: { dev: boolean; https: boolean }): string {
  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": ["'self'", "'unsafe-inline'", ...(dev ? ["'unsafe-eval'"] : []), ...PAYSTACK, ...ANALYTICS_SCRIPTS],
    "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": ["'self'", "data:", "blob:", "https://i.ytimg.com", "https://*.google-analytics.com"],
    "font-src": ["'self'"],
    "connect-src": ["'self'", ...PAYSTACK, ...ANALYTICS_CONNECT, ...(dev ? ["ws:"] : [])],
    "frame-src": [...PAYSTACK, "https://www.youtube-nocookie.com"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
  };
  const policy = Object.entries(directives).map(([name, values]) => `${name} ${values.join(" ")}`);
  if (https) policy.push("upgrade-insecure-requests");
  return policy.join("; ");
}

type Header = { key: string; value: string };

export function securityHeaders(siteUrl: string, dev: boolean): { source: string; headers: Header[] }[] {
  const https = siteUrl.startsWith("https://");
  const common: Header[] = [
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(self)" },
    ...(https ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" }] : []),
  ];
  return [
    { source: "/:path*", headers: common },
    {
      // The Payload admin ships its own scripts and styles; the CSP covers the public site.
      source: "/((?!admin).*)",
      headers: [
        { key: "Content-Security-Policy", value: contentSecurityPolicy({ dev, https }) },
        { key: "X-Frame-Options", value: "DENY" },
      ],
    },
  ];
}
