import type { Metadata, Viewport } from "next";
import { Geist, Syne } from "next/font/google";
import { Cursor } from "@/components/cursor";
import { PointerGlow } from "@/components/pointer-glow";
import { PageCurtain } from "@/components/page-curtain";
import { SmoothScroll } from "@/components/smooth-scroll";
import { me } from "@/data/portfolio";
import { siteUrl } from "@/lib/site-url";
import "./globals.css";

// A wide, confident grotesque for headlines, and a plain sans for reading.
const heading = Syne({
  variable: "--font-heading",
  subsets: ["latin"],
});

const body = Geist({
  variable: "--font-body",
  subsets: ["latin"],
});

// The portfolio's details. Project pages under /work set their own.
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${me.name} — ${me.role}`,
    template: `%s · ${me.name}`,
  },
  description: me.description,
  openGraph: {
    type: "website",
    siteName: me.name,
    title: `${me.name} — ${me.role}`,
    description: me.description,
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#0f0d0b",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The portfolio sets data-mode on <html> before it paints (see portfolio/studio.tsx).
    <html lang="en" className={`${heading.variable} ${body.variable}`} suppressHydrationWarning>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-full focus:bg-ember focus:px-5 focus:py-2 focus:text-ink"
        >
          Skip to content
        </a>
        {children}
        <SmoothScroll />
        <PageCurtain />
        <Cursor />
        <PointerGlow />
      </body>
    </html>
  );
}
