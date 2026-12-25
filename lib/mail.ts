import { dailyLimit } from "./plans";
import { site } from "./site";

/*
 * Key emails through Resend. RESEND_FROM must be an address on a domain verified in Resend.
 * The default sender is Resend's test address, which only reaches the owner of the Resend account.
 */
const FROM = process.env.RESEND_FROM?.trim() || `${site.brand} <onboarding@resend.dev>`;

/** Returns true when Resend has accepted the email. */
export async function sendKeyMail(to: string, key: string, market: string) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return false;
  const curl = `curl "${site.url}/v1/${market === "all" ? "de" : market}/cars" -H "x-api-key: ${key}"`;
  const limit = `${dailyLimit.free} requests a day, free. It does not expire.`;
  const box = "padding:14px;border:1px solid #e2e8f0;border-radius:8px;background:#f8fafc;font-family:monospace;font-size:13px;word-break:break-all;color:#0f172a";
  try {
    const res = await fetch(`${process.env.RESEND_BASE_URL || "https://api.resend.com"}/emails`, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: FROM, to: [to], reply_to: site.email, subject: `Your ${site.brand} key`,
        text: `Your free API key:\n\n${key}\n\n${limit}\n\nFirst request:\n${curl}\n\nDocs: ${site.url}/docs\n\nYou did not ask for this? You can ignore this email.`,
        html: `<div style="max-width:560px;margin:0 auto;padding:24px;font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#475569">
<h1 style="font-size:22px;color:#0f172a">Your free API key</h1>
<p style="${box}">${key}</p><p>${limit}</p>
<p>First request:</p><p style="${box}">${curl.replace(/"/g, "&quot;")}</p>
<p><a href="${site.url}/docs" style="color:#0f172a">Read the docs</a></p>
<p style="font-size:13px">You did not ask for this? You can ignore this email.</p></div>`,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error(`Resend answered ${res.status}:`, (await res.text()).slice(0, 300));
    return res.ok;
  } catch (err) {
    console.error("Resend failed:", err instanceof Error ? err.message : err);
    return false;
  }
}
