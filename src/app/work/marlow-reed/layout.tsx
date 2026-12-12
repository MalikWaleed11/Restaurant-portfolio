import type { Viewport } from "next";
import { Inter_Tight, Manrope } from "next/font/google";

// The agency's own type: a tight, modern grotesque for headlines and prices,
// and a clean geometric sans for details and forms.
const display = Inter_Tight({
  variable: "--font-realty-display",
  subsets: ["latin"],
});

const body = Manrope({
  variable: "--font-realty-body",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  themeColor: "#f6f2ec",
};

/** Wraps the agency in its palette and fonts (see .theme-marlow in globals.css). */
export default function MarlowReedLayout({ children }: LayoutProps<"/work/marlow-reed">) {
  return (
    <div
      className={`${display.variable} ${body.variable} theme-marlow min-h-screen bg-ink font-sans text-cream antialiased`}
    >
      {children}
    </div>
  );
}
