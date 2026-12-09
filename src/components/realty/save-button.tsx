"use client";

import { HeartIcon } from "@/components/icons";
import { toggleSaved, useSaved } from "@/components/realty/store";

/** A heart that saves a home in this browser. */
export function SaveButton({
  id,
  title,
  className = "",
  withLabel = false,
}: {
  id: string;
  title: string;
  className?: string;
  withLabel?: boolean;
}) {
  const saved = useSaved();
  const on = saved.has(id);

  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={withLabel ? undefined : `Save ${title}`}
      onClick={() => toggleSaved(id)}
      className={`inline-flex items-center justify-center gap-2 transition active:scale-90 ${className}`}
    >
      <HeartIcon className={`text-xl transition ${on ? "fill-current text-thyme" : ""}`} />
      {withLabel && (on ? "Saved" : "Save")}
    </button>
  );
}
