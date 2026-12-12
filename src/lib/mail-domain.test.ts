import { describe, expect, it, vi } from "vitest";
import { canReceiveMail, mailCheckWorks, type Lookups } from "@/lib/mail-domain";

const fail = (code: string) => Promise.reject(Object.assign(new Error(code), { code }));

/** Stand-in DNS: each lookup answers with records or an error code. */
function dns({ mx, a, aaaa }: { mx?: { exchange: string; priority: number }[] | string; a?: string[] | string; aaaa?: string[] | string }) {
  const answer = <T,>(value: T | string | undefined) =>
    typeof value === "string" ? fail(value) : value === undefined ? fail("ENODATA") : Promise.resolve(value);
  return {
    resolveMx: vi.fn(() => answer(mx)),
    resolve4: vi.fn(() => answer(a)),
    resolve6: vi.fn(() => answer(aaaa)),
  } as unknown as Lookups;
}

describe("canReceiveMail", () => {
  it("says yes when the domain lists mail servers", async () => {
    expect(await canReceiveMail("gmail.com", dns({ mx: [{ exchange: "gmail-smtp-in.l.google.com", priority: 5 }] }))).toBe(true);
  });

  it("says no when the domain doesn't exist", async () => {
    expect(await canReceiveMail("no-such-place.xyz", dns({ mx: "ENOTFOUND", a: "ENOTFOUND", aaaa: "ENOTFOUND" }))).toBe(false);
  });

  it("says no when the domain says it takes no email (a null MX)", async () => {
    expect(await canReceiveMail("example.com", dns({ mx: [{ exchange: "", priority: 0 }], a: ["93.184.215.14"] }))).toBe(false);
  });

  it("falls back to the domain's own address when it lists no mail servers", async () => {
    expect(await canReceiveMail("small.example", dns({ mx: "ENODATA", a: ["192.0.2.1"] }))).toBe(true);
    expect(await canReceiveMail("small.example", dns({ mx: "ENODATA", aaaa: ["2001:db8::1"] }))).toBe(true);
    expect(await canReceiveMail("empty.example", dns({ mx: "ENODATA", a: "ENODATA", aaaa: "ENOTFOUND" }))).toBe(false);
  });

  it("gives the benefit of the doubt when DNS can't answer", async () => {
    expect(await canReceiveMail("gmail.com", dns({ mx: "ETIMEOUT" }))).toBe(true);
    expect(await canReceiveMail("gmail.com", dns({ mx: "ENODATA", a: "ESERVFAIL", aaaa: "ENODATA" }))).toBe(true);
  });

  it("gives up waiting, and lets the address through, after the time limit", async () => {
    const slow = { resolveMx: () => new Promise(() => {}) } as unknown as Lookups;
    expect(await canReceiveMail("gmail.com", slow, 20)).toBe(true);
  });

  it("looks up international domains in their ASCII form", async () => {
    const lookups = dns({ mx: [{ exchange: "mx.example", priority: 10 }] });
    await canReceiveMail("Bücher.de.", lookups);
    expect(lookups.resolveMx).toHaveBeenCalledWith("xn--bcher-kva.de");
  });
});

describe("mailCheckWorks", () => {
  it("is true when lookups tell a real provider from a made-up domain", async () => {
    const lookups = {
      resolveMx: (name: string) => (name === "gmail.com" ? Promise.resolve([{ exchange: "mx.google.com", priority: 5 }]) : fail("ENOTFOUND")),
      resolve4: () => fail("ENOTFOUND"),
      resolve6: () => fail("ENOTFOUND"),
    } as unknown as Lookups;
    expect(await mailCheckWorks(lookups)).toBe(true);
  });

  it("is false when DNS doesn't answer, since then every address gets through", async () => {
    expect(await mailCheckWorks(dns({ mx: "ECONNREFUSED" }))).toBe(false);
  });
});
