"use client";

import { ArrowRightIcon } from "@/components/icons";
import { PACKAGE_EVENT, packageMessage } from "@/data/portfolio";

/**
 * Takes the visitor to the contact form and starts their message with the
 * package's name. The link still works as a plain jump without JavaScript.
 */
export function AskAboutPackage({ name, featured }: { name: string; featured: boolean }) {
  return (
    <a
      href="#contact-form"
      onClick={() => window.dispatchEvent(new CustomEvent(PACKAGE_EVENT, { detail: packageMessage(name) }))}
      className={`btn group w-full ${featured ? "btn-primary" : "btn-ghost"}`}
    >
      Ask about {name}
      <ArrowRightIcon className="transition-transform group-hover:translate-x-1" />
    </a>
  );
}
