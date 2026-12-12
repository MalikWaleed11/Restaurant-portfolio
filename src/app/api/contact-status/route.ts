import { connection } from "next/server";
import { describeContactSetup } from "@/lib/contact";
import { mailCheckWorks } from "@/lib/mail-domain";

/**
 * GET /api/contact-status: whether the contact form can send email from this
 * deployment, and if not, why. It never includes the key, so it's safe to
 * open in a browser while setting things up on Vercel. It also says whether
 * the check on visitors' email addresses gets real answers here.
 */
export async function GET() {
  // Check the deployment's settings when asked, not the ones at build time.
  await connection();
  const emailAddressCheck = (await mailCheckWorks())
    ? "working: addresses whose domain can't take email are turned away"
    : "not working here: DNS lookups don't answer, so every address is let through";
  return Response.json(
    { ...describeContactSetup(process.env), emailAddressCheck },
    { headers: { "Cache-Control": "no-store" } },
  );
}
