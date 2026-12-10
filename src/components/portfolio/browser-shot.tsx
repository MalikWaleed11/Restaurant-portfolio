import Image, { type StaticImageData } from "next/image";

/**
 * A screenshot inside a simple browser window. By default it's wiped into
 * view as it scrolls in; one that's on screen from the start shouldn't be.
 */
export function BrowserShot({
  image,
  alt,
  sizes,
  preload = false,
  wipe = true,
}: {
  image: StaticImageData;
  alt: string;
  sizes: string;
  preload?: boolean;
  wipe?: boolean;
}) {
  return (
    <div data-clip={wipe || undefined} className="overflow-hidden rounded-xl border border-line bg-ink shadow-2xl shadow-black/60">
      <div className="flex items-center gap-1.5 border-b border-line bg-ash px-3 py-2 sm:px-4 sm:py-2.5" aria-hidden="true">
        <span className="size-2 rounded-full bg-cream/20 sm:size-2.5" />
        <span className="size-2 rounded-full bg-cream/20 sm:size-2.5" />
        <span className="size-2 rounded-full bg-cream/20 sm:size-2.5" />
      </div>
      <Image src={image} alt={alt} placeholder="blur" sizes={sizes} preload={preload} className="block h-auto w-full" />
    </div>
  );
}
