import { connection } from "next/server";
import { describeContactSetup } from "@/lib/contact";

/**
 * GET /api/contact-status: whether the contact form can send email from this
 * deployment, and if not, why. It never includes the key, so it's safe to
 * open in a browser while setting things up on Vercel.
 */
export async function GET() {
  // Check the deployment's settings when asked, not the ones at build time.
  await connection();
  return Response.json(describeContactSetup(process.env), {
    headers: { "Cache-Control": "no-store" },
  });
}
