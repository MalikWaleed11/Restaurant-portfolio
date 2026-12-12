"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from "@/components/icons";
import { SectionHeading } from "@/components/ui";
import { gallery } from "@/data/content";

export function Gallery() {
  const [index, setIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  // Keep the native <dialog> in sync with React state. Using the platform
  // dialog gives us focus trapping, Escape-to-close and focus return for free.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (index !== null && !dialog.open) dialog.showModal();
    if (index === null && dialog.open) dialog.close();
  }, [index]);

  const step = (delta: number) =>
    setIndex((i) => (i === null ? i : (i + delta + gallery.length) % gallery.length));

  const current = index !== null ? gallery[index] : null;

  return (
    <section id="gallery" aria-labelledby="gallery-title" className="py-24 lg:py-36">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <SectionHeading id="gallery-title" eyebrow="Gallery" title="A look inside" align="center">
          Candlelit corners, a busy open kitchen and a terrace that comes alive
          in summer.
        </SectionHeading>

        <ul className="mt-16 columns-1 gap-5 sm:columns-2 lg:columns-3">
          {gallery.map((image, i) => (
            <li key={image.caption} data-clip="wipe" className="mb-5 break-inside-avoid">
              <button
                type="button"
                onClick={() => setIndex(i)}
                data-cursor="View"
                className="group grain relative block w-full overflow-hidden rounded-3xl"
                aria-label={`View larger: ${image.caption}`}
              >
                <Image
                  src={image.src}
                  alt={image.alt}
                  placeholder="blur"
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="h-auto w-full transition duration-700 group-hover:scale-105"
                />
                <span className="absolute inset-0 z-10 flex items-end bg-gradient-to-t from-ink/80 via-transparent p-5 text-left opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                  <span className="font-display text-lg">{image.caption}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <dialog
        ref={dialogRef}
        aria-label={current ? current.caption : "Image viewer"}
        onClose={() => setIndex(null)}
        onClick={(e) => e.target === e.currentTarget && setIndex(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
        className="m-auto max-h-[92vh] w-[min(92vw,1100px)] overflow-visible bg-transparent p-0 text-cream backdrop:bg-ink/90 backdrop:backdrop-blur-sm"
      >
        {current && (
          <figure className="relative">
            <Image
              src={current.src}
              alt={current.alt}
              placeholder="blur"
              sizes="92vw"
              className="max-h-[80vh] w-full rounded-2xl object-contain"
            />
            <figcaption className="mt-4 flex items-center justify-between gap-4">
              <span className="font-display text-xl">{current.caption}</span>
              <span className="text-sm text-stone tabular-nums">
                {index! + 1} / {gallery.length}
              </span>
            </figcaption>

            <div className="absolute top-3 right-3 flex gap-2">
              <button type="button" onClick={() => step(-1)} aria-label="Previous image" className="lightbox-btn">
                <ChevronLeftIcon />
              </button>
              <button type="button" onClick={() => step(1)} aria-label="Next image" className="lightbox-btn">
                <ChevronRightIcon />
              </button>
              <button
                type="button"
                onClick={() => setIndex(null)}
                aria-label="Close image viewer"
                className="lightbox-btn"
                autoFocus
              >
                <CloseIcon />
              </button>
            </div>
          </figure>
        )}
      </dialog>
    </section>
  );
}
