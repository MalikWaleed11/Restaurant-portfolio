import type { Viewport } from "next";
import { Anton, Archivo } from "next/font/google";

// The gym's own type: a tall, condensed poster face for headlines and a
// sturdy grotesque for everything else.
const display = Anton({
  variable: "--font-gym-display",
  subsets: ["latin"],
  weight: "400",
});

const body = Archivo({
  variable: "--font-gym-body",
  subsets: ["latin"],
  axes: ["wdth"],
});

export const viewport: Viewport = {
  themeColor: "#0a0b09",
};

/** Wraps the gym in its palette and fonts (see .theme-volt in globals.css). */
export default function VoltLayout({ children }: LayoutProps<"/work/volt">) {
  return (
    <div
      className={`${display.variable} ${body.variable} theme-volt min-h-screen bg-ink font-sans text-cream antialiased`}
    >
      {children}
    </div>
  );
}
