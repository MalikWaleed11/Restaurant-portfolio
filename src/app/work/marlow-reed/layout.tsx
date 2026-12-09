import type { Viewport } from "next";
import { Instrument_Serif, Manrope } from "next/font/google";

// The agency's own type: a fine, slightly condensed serif for headlines and
// a clean geometric sans for prices, details and forms.
const display = Instrument_Serif({
  variable: "--font-realty-display",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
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
