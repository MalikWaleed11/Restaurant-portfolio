import Link from "next/link";
import { me } from "@/data/portfolio";

export default function NotFound() {
  return (
    <main
      id="main"
      className="grid min-h-svh place-items-center bg-[radial-gradient(ellipse_at_center,rgb(232_135_58/0.15),transparent_60%)] px-6 text-center"
    >
      <div>
        <p className="font-display text-xl tracking-tight">
          {me.name}
          <span className="text-ember">.</span>
        </p>
        <p className="mt-12 font-display text-8xl font-light text-ember">404</p>
        <h1 className="mt-4 font-display text-3xl">This page doesn&apos;t exist.</h1>
        <p className="mt-3 text-stone">It may have moved, or the link has a typo.</p>
        <Link href="/" className="btn btn-primary mt-10">
          Back to the homepage
        </Link>
      </div>
    </main>
  );
}
