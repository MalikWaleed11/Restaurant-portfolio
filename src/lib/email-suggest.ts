/*
 * Spots a likely typo in an email address, like "gmial.com" or "gmail.con",
 * and suggests the address it was probably meant to be. Only the big email
 * providers are matched, so a business's own domain is never "corrected",
 * except for an obvious slip in its ending (".con" for ".com").
 *
 * Pure, so the form can show the hint as you type and the tests cover it.
 */

/** The providers most visitors use. Real look-alikes (mail.com, email.com) are here so they're left alone. */
const PROVIDERS = [
  "gmail.com",
  "yahoo.com",
  "hotmail.com",
  "outlook.com",
  "icloud.com",
  "aol.com",
  "live.com",
  "msn.com",
  "me.com",
  "mac.com",
  "googlemail.com",
  "ymail.com",
  "proton.me",
  "protonmail.com",
  "gmx.com",
  "mail.com",
  "email.com",
  "zoho.com",
  "yandex.com",
  "comcast.net",
  "att.net",
  "verizon.net",
  "sbcglobal.net",
  "yahoo.co.uk",
  "hotmail.co.uk",
  "btinternet.com",
];

/** Endings that are almost always a slip of the finger. */
const ENDING_FIXES: Record<string, string> = {
  con: "com",
  cmo: "com",
  ocm: "com",
  vom: "com",
  xom: "com",
  comm: "com",
  coom: "com",
  nte: "net",
  ent: "net",
  ogr: "org",
  rog: "org",
};

/**
 * How many single-letter edits (adding, removing or changing a letter, or
 * swapping two next to each other) turn one word into the other.
 */
export function editDistance(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[a.length][b.length];
}

/** The provider a mistyped domain was most likely meant to be, if any. */
function closestProvider(domain: string): string | null {
  let best: string | null = null;
  let bestDistance = Infinity;
  for (const provider of PROVIDERS) {
    // Short names allow one slip, longer ones two: "gmial.co" is gmail.com.
    const allowed = provider.length >= 9 ? 2 : 1;
    const distance = editDistance(domain, provider);
    if (distance <= allowed && distance < bestDistance) {
      best = provider;
      bestDistance = distance;
    }
  }
  return best;
}

/**
 * The address the visitor probably meant, or null if it looks fine (or
 * isn't an address at all). The part before the @ is kept as typed.
 */
export function suggestEmail(value: string): string | null {
  const email = value.trim();
  const at = email.lastIndexOf("@");
  if (at < 1 || at === email.length - 1 || email.indexOf("@") !== at || /\s/.test(email)) return null;
  const local = email.slice(0, at);
  const domain = email.slice(at + 1).toLowerCase().replace(/\.$/, "");

  if (PROVIDERS.includes(domain)) return null;
  // "gmail" on its own: the ending was left off.
  const withEnding = domain.includes(".") ? domain : `${domain}.com`;
  const provider = closestProvider(withEnding);
  if (provider) return `${local}@${provider}`;

  const dot = domain.lastIndexOf(".");
  const ending = ENDING_FIXES[domain.slice(dot + 1)];
  if (dot > 0 && ending) return `${local}@${domain.slice(0, dot + 1)}${ending}`;
  return null;
}
