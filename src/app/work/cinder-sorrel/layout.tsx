import { Bricolage_Grotesque } from "next/font/google";

// The restaurant's own headline type: a characterful grotesque, set
// condensed and heavy. Body text uses the portfolio's sans.
const display = Bricolage_Grotesque({
  variable: "--font-cinder-display",
  subsets: ["latin"],
  axes: ["wdth"],
});

/** Gives the restaurant its own headline font (see .theme-cinder in globals.css). */
export default function CinderSorrelLayout({ children }: LayoutProps<"/work/cinder-sorrel">) {
  return <div className={`${display.variable} theme-cinder`}>{children}</div>;
}
