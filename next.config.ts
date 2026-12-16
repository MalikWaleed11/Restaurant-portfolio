import type { NextConfig } from "next";

/*
 * What browsers may do with the site's pages. Everything the pages load
 * (scripts, styles, fonts, pictures, the film's frames, the phone video)
 * comes from the site itself, so nothing from anywhere else is let in, no
 * other site may show the pages in a frame, and forms only send here.
 * Inline scripts stay allowed: Next.js and the theme switch use them, and
 * the pages stay prerendered (a per-visit nonce would make every page
 * dynamic). Development also needs eval for React's error overlay.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "font-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  // The same as frame-ancestors, for older browsers.
  { key: "X-Frame-Options", value: "DENY" },
  // Files are only ever treated as the type the server says they are.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Other sites see that a visitor came from here, but not which page.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // The site never needs the camera, microphone or location.
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
];

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // The liquid film's frames: a new folder whenever they're drawn again
      // (see filmFramePath), so browsers can keep them for good.
      {
        source: "/film/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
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
