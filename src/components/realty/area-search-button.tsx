"use client";

import { ArrowRightIcon } from "@/components/icons";
import { goTo, search } from "@/components/realty/store";
import type { AreaId } from "@/data/realty";

/** Shows the homes in one neighborhood. */
export function AreaSearchButton({ area, label }: { area: AreaId; label: string }) {
  return (
    <button
      type="button"
      onClick={() => {
        search.newSearch({ area });
        goTo("homes");
      }}
      className="group/btn mt-6 inline-flex items-center gap-2 font-semibold text-ember"
    >
      {label}
      <ArrowRightIcon className="transition-transform group-hover/btn:translate-x-1" />
    </button>
  );
}
