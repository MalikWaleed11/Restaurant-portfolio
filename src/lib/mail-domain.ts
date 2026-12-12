import { promises as dns } from "node:dns";
import { domainToASCII } from "node:url";

/*
 * Checks, on the server, that the part of an email address after the @ can
 * receive email at all. It catches made-up and mistyped domains
 * ("jamie@gmial.co", "jamie@asdf.xyz"). It can't tell whether the person's
 * own mailbox exists: no website can, as email providers don't say.
 */

/** The three lookups the check needs, so the tests can stand in for DNS. */
export type Lookups = Pick<dns.Resolver, "resolveMx" | "resolve4" | "resolve6">;

const resolver = new dns.Resolver({ timeout: 2000, tries: 2 });

/** Answers that mean "there's nothing there", rather than "couldn't ask". */
const ABSENT = new Set(["ENOTFOUND", "ENODATA"]);

const codeOf = (error: unknown) => (error as { code?: string } | null)?.code ?? "";

/**
 * True unless DNS clearly says the domain can't take email: it doesn't exist,
 * it publishes a "no email here" record (a null MX), or it has neither mail
 * servers nor an address of its own (which mail servers fall back to).
 *
 * Only a clear "no" counts. If a lookup fails some other way or takes too
 * long, the address gets the benefit of the doubt, so a slow DNS server never
 * stops a real person getting in touch.
 */
export async function canReceiveMail(domain: string, lookups: Lookups = resolver, timeoutMs = 4000) {
  const name = domainToASCII(domain.trim().toLowerCase().replace(/\.$/, ""));
  if (name === "") return false;

  const check = async () => {
    try {
      const records = await lookups.resolveMx(name);
      if (records.some((r) => r.exchange !== "" && r.exchange !== ".")) return true;
      if (records.length > 0) return false; // A null MX: this domain takes no email.
    } catch (error) {
      if (codeOf(error) === "ENOTFOUND") return false;
      if (!ABSENT.has(codeOf(error))) return true;
    }
    // No mail servers listed, so email goes to the domain's own address, if any.
    const found = await Promise.allSettled([lookups.resolve4(name), lookups.resolve6(name)]);
    if (found.some((r) => r.status === "fulfilled" && r.value.length > 0)) return true;
    return found.some((r) => r.status === "rejected" && !ABSENT.has(codeOf(r.reason)));
  };

  let timer: ReturnType<typeof setTimeout> | undefined;
  const giveUp = new Promise<boolean>((resolve) => {
    timer = setTimeout(() => resolve(true), timeoutMs);
  });
  try {
    return await Promise.race([check(), giveUp]);
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Whether the check gives real answers where this code runs: a big provider
 * passes and a domain that can't exist (".invalid" is reserved) fails. Shown
 * on /api/contact-status.
 */
export async function mailCheckWorks(lookups: Lookups = resolver) {
  const [real, madeUp] = await Promise.all([
    canReceiveMail("gmail.com", lookups),
    canReceiveMail("no-such-domain.invalid", lookups),
  ]);
  return real && !madeUp;
}
