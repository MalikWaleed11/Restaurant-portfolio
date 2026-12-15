import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const send = vi.hoisted(() => vi.fn());

vi.mock("resend", () => ({
  Resend: class {
    emails = { send };
  },
}));
// No real DNS lookups: each test says whether the address's domain takes email.
const canReceiveMail = vi.hoisted(() => vi.fn());
vi.mock("@/lib/mail-domain", () => ({ canReceiveMail }));
// The real file imports a screenshot, which only Next.js knows how to load.
vi.mock("@/data/portfolio", () => ({ me: { email: "owner@example.com" } }));

const { sendContactMessage } = await import("@/app/actions");

const idle = { status: "idle" } as const;

function form(fields: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
}

const good = {
  name: "Jamie Rivera",
  email: "jamie@example.com",
  phone: "",
  message: "I run a small bakery and need a new website.",
};

describe("sendContactMessage", () => {
  beforeEach(() => {
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("CONTACT_FROM_EMAIL", "");
    vi.stubEnv("CONTACT_TO_EMAIL", "");
    vi.spyOn(console, "error").mockImplementation(() => {});
    send.mockReset();
    canReceiveMail.mockReset().mockResolvedValue(true);
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("emails me the message, with Reply-To set to the visitor", async () => {
    send.mockResolvedValue({ data: { id: "email_1" }, error: null });

    const state = await sendContactMessage(idle, form(good));

    expect(state).toEqual({ status: "success", name: "Jamie", email: "jamie@example.com" });
    expect(send).toHaveBeenCalledOnce();
    const [email, options] = send.mock.calls[0];
    expect(email).toMatchObject({
      from: "Portfolio contact form <onboarding@resend.dev>",
      to: ["owner@example.com"],
      replyTo: "jamie@example.com",
      subject: "New project enquiry from Jamie Rivera",
    });
    expect(email.text).toContain(good.message);
    expect(options.idempotencyKey).toMatch(/^contact-form\/[0-9a-f]{32}$/);
  });

  it("sends from my own address once one is set up", async () => {
    vi.stubEnv("CONTACT_FROM_EMAIL", "hello@example.com");
    send.mockResolvedValue({ data: { id: "email_1" }, error: null });

    await sendContactMessage(idle, form(good));

    expect(send.mock.calls[0][0].from).toBe("Portfolio contact form <hello@example.com>");
  });

  it("delivers to another inbox when CONTACT_TO_EMAIL is set", async () => {
    vi.stubEnv("CONTACT_TO_EMAIL", " inbox@example.com ");
    send.mockResolvedValue({ data: { id: "email_1" }, error: null });

    const state = await sendContactMessage(idle, form(good));

    expect(state.status).toBe("success");
    expect(send.mock.calls[0][0].to).toEqual(["inbox@example.com"]);
  });

  it("tells visitors my public address if it can't send", async () => {
    vi.stubEnv("CONTACT_TO_EMAIL", "inbox@example.com");
    send.mockResolvedValue({ data: null, error: { name: "validation_error", message: "nope" } });

    const state = await sendContactMessage(idle, form(good));

    expect(state).toMatchObject({ status: "error", message: expect.stringContaining("owner@example.com") });
  });

  it("returns field errors without sending anything", async () => {
    const state = await sendContactMessage(idle, form({ ...good, email: "nope" }));

    expect(state).toMatchObject({ status: "error", errors: { email: expect.any(String) } });
    expect(send).not.toHaveBeenCalled();
  });

  it("turns away an address whose domain can't take email, without sending", async () => {
    canReceiveMail.mockResolvedValue(false);

    const state = await sendContactMessage(idle, form({ ...good, email: "jamie@gmial.co" }));

    expect(canReceiveMail).toHaveBeenCalledWith("gmial.co");
    expect(state).toEqual({
      status: "error",
      message: "Please check the highlighted fields and try again.",
      errors: { email: "Email can't be delivered to “gmial.co”. Please check for a typo." },
      values: { ...good, email: "jamie@gmial.co" },
    });
    expect(send).not.toHaveBeenCalled();
  });

  it("includes the phone number when one is given", async () => {
    send.mockResolvedValue({ data: { id: "email_1" }, error: null });

    await sendContactMessage(idle, form({ ...good, phone: "555 123 4567" }));

    expect(send.mock.calls[0][0].text).toContain("Phone: 555 123 4567");
  });

  it("quietly ignores bots that fill in the hidden field", async () => {
    const state = await sendContactMessage(idle, form({ ...good, website: "spam.example" }));

    expect(state).toEqual(idle);
    expect(send).not.toHaveBeenCalled();
  });

  it("keeps what was typed and points to my email when sending fails", async () => {
    send.mockResolvedValue({ data: null, error: { name: "validation_error", message: "Nope" } });

    const state = await sendContactMessage(idle, form(good));

    expect(state).toEqual({
      status: "error",
      message: expect.stringContaining("owner@example.com"),
      errors: {},
      values: good,
    });
  });

  it("doesn't try to send when no API key is set", async () => {
    vi.stubEnv("RESEND_API_KEY", "");

    const state = await sendContactMessage(idle, form(good));

    expect(state).toMatchObject({ status: "error", message: expect.stringContaining("owner@example.com") });
    expect(send).not.toHaveBeenCalled();
  });
});

describe("sendContactMessage with the key in a variable's name", () => {
  const secret = "re_AbCdEf123456_7890XyZaBcDeF";
  beforeEach(() => {
    vi.stubEnv("RESEND_API_KEY", "");
    vi.stubEnv(secret, "RESEND_API_KEY");
    send.mockReset();
    canReceiveMail.mockReset().mockResolvedValue(true);
  });
  afterEach(() => vi.unstubAllEnvs());

  it("still sends", async () => {
    send.mockResolvedValue({ data: { id: "email_1" }, error: null });
    const state = await sendContactMessage(idle, form(good));
    expect(state).toMatchObject({ status: "success" });
    expect(send).toHaveBeenCalledOnce();
  });
});
