import type { Metadata, Viewport } from "next";
import { Fraunces, Geist } from "next/font/google";
import { SmoothScroll } from "@/components/smooth-scroll";
import { me } from "@/data/portfolio";
import { siteUrl } from "@/lib/site-url";
import "./globals.css";

const heading = Fraunces({
  variable: "--font-heading",
  subsets: ["latin"],
  axes: ["SOFT", "opsz"],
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

/**
 * Runs before the first paint. If the visitor is happy with motion, hide the
 * hero text until GSAP plays the intro, so it doesn't flash in and then
 * vanish. If the intro never starts, the text is shown after a few seconds.
 */
const motionScript = `(function(){try{var d=document.documentElement;if(matchMedia("(prefers-reduced-motion: no-preference)").matches){d.classList.add("motion");setTimeout(function(){d.classList.remove("motion")},4000)}}catch(e){}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The pre-paint script changes the class list, so React mustn't fuss.
    <html lang="en" className={`${heading.variable} ${body.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionScript }} />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-full focus:bg-ember focus:px-5 focus:py-2 focus:text-ink"
        >
          Skip to content
        </a>
        {children}
        <SmoothScroll />
      </body>
    </html>
  );
}
