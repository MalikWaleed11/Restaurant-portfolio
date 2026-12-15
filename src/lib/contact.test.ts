import { describe, expect, it } from "vitest";
import {
  composeContactEmail,
  describeContactSetup,
  findResendKey,
  inboxFor,
  isValidPhone,
  MESSAGE_MAX,
  NAME_MAX,
  readContactForm,
  validateContactMessage,
} from "@/lib/contact";

const good = {
  name: "Jamie Rivera",
  email: "jamie@example.com",
  phone: "",
  message: "I run a small bakery and need a new website.",
};

describe("validateContactMessage", () => {
  it("accepts a normal message and tidies it", () => {
    const result = validateContactMessage({
      name: "  Jamie \n Rivera ",
      email: " Jamie@Example.com ",
      phone: " +1 (555)  123-4567 ",
      message: "  Hello there,\r\nI need a website.  ",
    });
    expect(result).toEqual({
      ok: true,
      data: {
        name: "Jamie Rivera",
        email: "jamie@example.com",
        phone: "+1 (555) 123-4567",
        message: "Hello there,\nI need a website.",
      },
    });
  });

  it("flags every empty field at once", () => {
    const result = validateContactMessage({ name: " ", email: "", phone: "", message: "  " });
    expect(result).toEqual({
      ok: false,
      errors: {
        name: "Please tell me your name.",
        email: "Please enter your email so I can reply.",
        message: "Please write a message.",
      },
    });
  });

  it("rejects an invalid email", () => {
    const result = validateContactMessage({ ...good, email: "jamie@example" });
    expect(result).toEqual({
      ok: false,
      errors: { email: "That doesn't look like an email address." },
    });
  });

  it("leaves the phone number optional, but checks one that's given", () => {
    expect(validateContactMessage({ ...good, phone: "  " }).ok).toBe(true);
    expect(validateContactMessage({ ...good, phone: "call me maybe" })).toEqual({
      ok: false,
      errors: { phone: "That doesn't look like a phone number." },
    });
  });

  it("asks for more than a few words", () => {
    const result = validateContactMessage({ ...good, message: "Hi!" });
    expect(result).toMatchObject({ ok: false, errors: { message: expect.stringContaining("a little more") } });
  });

  it("caps the name and message length", () => {
    expect(validateContactMessage({ ...good, name: "a".repeat(NAME_MAX + 1) })).toMatchObject({
      ok: false,
      errors: { name: "That name is too long." },
    });
    expect(validateContactMessage({ ...good, message: "a".repeat(MESSAGE_MAX + 1) })).toMatchObject({
      ok: false,
      errors: { message: expect.stringContaining("5,000 characters") },
    });
    expect(validateContactMessage({ ...good, message: "a".repeat(MESSAGE_MAX) }).ok).toBe(true);
  });
});

describe("isValidPhone", () => {
  it("accepts numbers written the usual ways", () => {
    for (const phone of ["5551234567", "(555) 123-4567", "+1 555.123.4567", "+44 20 7946 0958", "+92 300 1234567"]) {
      expect(isValidPhone(phone), phone).toBe(true);
    }
  });

  it("rejects letters, too few digits and too many", () => {
    for (const phone of ["555-CALL-NOW", "123 45", "--- --- ----", "1234567890123456", "555 1234 ext 5"]) {
      expect(isValidPhone(phone), phone).toBe(false);
    }
  });
});

describe("readContactForm", () => {
  it("reads the four fields, treating missing ones as empty", () => {
    const form = new FormData();
    form.set("name", "Jamie");
    form.set("email", "jamie@example.com");
    expect(readContactForm(form)).toEqual({ name: "Jamie", email: "jamie@example.com", phone: "", message: "" });
  });
});

describe("composeContactEmail", () => {
  it("puts the sender in the subject and the message in both versions", () => {
    const email = composeContactEmail(good);
    expect(email.subject).toBe("New project enquiry from Jamie Rivera");
    expect(email.text).toContain("Jamie Rivera <jamie@example.com>");
    expect(email.text).toContain(good.message);
    expect(email.html).toContain(good.message);
  });

  it("adds the phone number, as a link to call, only when one was given", () => {
    expect(composeContactEmail(good).text).not.toContain("Phone");
    expect(composeContactEmail(good).html).not.toContain("tel:");
    const email = composeContactEmail({ ...good, phone: "+1 (555) 123-4567" });
    expect(email.text).toContain("Phone: +1 (555) 123-4567");
    expect(email.html).toContain('<a href="tel:+15551234567"');
    expect(email.html).toContain(">+1 (555) 123-4567</a>");
  });

  it("escapes anything that looks like HTML", () => {
    const email = composeContactEmail({
      name: "<b>Eve</b>",
      email: "eve@example.com",
      phone: "",
      message: `<script>alert("hi")</script> & <a href='x'>link</a>`,
    });
    expect(email.html).not.toContain("<script>");
    expect(email.html).not.toContain("<b>Eve</b>");
    expect(email.html).toContain("&lt;script&gt;alert(&quot;hi&quot;)&lt;/script&gt; &amp; &lt;a href=&#39;x&#39;&gt;");
  });
});

describe("inboxFor", () => {
  it("uses the public address unless CONTACT_TO_EMAIL is set", () => {
    expect(inboxFor({}, "me@example.com")).toBe("me@example.com");
    expect(inboxFor({ CONTACT_TO_EMAIL: "  " }, "me@example.com")).toBe("me@example.com");
    expect(inboxFor({ CONTACT_TO_EMAIL: " inbox@example.com " }, "me@example.com")).toBe("inbox@example.com");
  });
});

describe("describeContactSetup", () => {
  it("is ready when the key is set", () => {
    expect(describeContactSetup({ VERCEL_ENV: "production", RESEND_API_KEY: "re_abc123" })).toEqual({
      ready: true,
      environment: "production",
      problems: [],
      inbox: "the public address on the site",
    });
  });

  it("says when messages go to the CONTACT_TO_EMAIL inbox, without naming it", () => {
    const setup = describeContactSetup({ RESEND_API_KEY: "re_abc123", CONTACT_TO_EMAIL: "inbox@example.com" });
    expect(setup.inbox).toBe("the address in CONTACT_TO_EMAIL");
    expect(JSON.stringify(setup)).not.toContain("inbox@example.com");
  });

  it("says when the key is missing from this environment", () => {
    const setup = describeContactSetup({ VERCEL_ENV: "production" });
    expect(setup.ready).toBe(false);
    expect(setup.problems).toEqual(["RESEND_API_KEY isn't available in the production environment."]);
  });

  it("spots a misnamed variable", () => {
    const setup = describeContactSetup({ resend_api_key: "re_abc123", RESEND_BASE_URL: "https://api.resend.com" });
    expect(setup.environment).toBe("local");
    expect(setup.problems).toContain(
      "Found a similar variable name: resend_api_key. It must be exactly RESEND_API_KEY.",
    );
    expect(JSON.stringify(setup)).not.toContain("RESEND_BASE_URL");
  });

  it("still works when the key was typed into the name box, without repeating it", () => {
    const secret = "re_AbCdEf123456_7890XyZaBcDeF";
    const env = { VERCEL_ENV: "production", [secret]: "RESEND_API_KEY" };
    expect(findResendKey(env)).toBe(secret);
    const setup = describeContactSetup(env);
    expect(setup.ready).toBe(true);
    expect(setup.problems[0]).toContain("in a variable's name instead of its value");
    expect(JSON.stringify(setup)).not.toContain(secret);
  });

  it("prefers RESEND_API_KEY when both exist", () => {
    expect(findResendKey({ RESEND_API_KEY: "re_right", re_AbCdEf123456_7890XyZaBcDeF: "x" })).toBe("re_right");
  });

  it("flags a value that isn't a Resend key", () => {
    expect(describeContactSetup({ RESEND_API_KEY: "RESEND_API_KEY" }).problems).toEqual([
      "RESEND_API_KEY doesn't start with re_, so it isn't a Resend API key.",
    ]);
  });
});
