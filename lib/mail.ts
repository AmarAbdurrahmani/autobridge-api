import type { Invoice } from "./invoices";
import { dailyLimit } from "./plans";
import { site } from "./site";

/*
 * Key emails through Resend. RESEND_FROM must be an address on a domain verified in Resend.
 * The default sender is Resend's test address, which only reaches the owner of the Resend account.
 */
const FROM = process.env.RESEND_FROM?.trim() || `${site.brand} <onboarding@resend.dev>`;

const boxed = (text: string) => `<p style="padding:14px;border:1px solid #e2e8f0;border-radius:8px;background:#f8fafc;font-family:monospace;font-size:13px;word-break:break-all;color:#0f172a">${text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;")}</p>`;
const page = (title: string, body: string) => `<div style="max-width:560px;margin:0 auto;padding:24px;font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#475569">
<h1 style="font-size:22px;color:#0f172a">${title}</h1>
${body}</div>`;
const firstRequest = (key: string, cc: string) => `curl "${site.url}/v1/${cc}/cars" -H "x-api-key: ${key}"`;

/** Returns true when Resend has accepted the email. */
async function send(to: string, subject: string, text: string, html: string) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return false;
  try {
    const res = await fetch(`${process.env.RESEND_BASE_URL || "https://api.resend.com"}/emails`, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM, to: [to], reply_to: site.email, subject, text, html }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error(`Resend answered ${res.status}:`, (await res.text()).slice(0, 300));
    return res.ok;
  } catch (err) {
    console.error("Resend failed:", err instanceof Error ? err.message : err);
    return false;
  }
}

export function sendKeyMail(to: string, key: string, market: string) {
  const curl = firstRequest(key, market === "all" ? "de" : market);
  const limit = `${dailyLimit.free} requests a day, free. It does not expire.`;
  return send(to, `Your ${site.brand} key`,
    `Your free API key:\n\n${key}\n\n${limit}\n\nFirst request:\n${curl}\n\nDocs: ${site.url}/docs\n\nYou did not ask for this? You can ignore this email.`,
    page("Your free API key", `${boxed(key)}<p>${limit}</p>
<p>First request:</p>${boxed(curl)}
<p><a href="${site.url}/docs" style="color:#0f172a">Read the docs</a></p>
<p style="font-size:13px">You did not ask for this? You can ignore this email.</p>`));
}

/** After a confirmed crypto payment: the key and the invoice. */
export function sendPurchaseMail(to: string, key: string, invoice: Invoice, pdf: string) {
  const curl = firstRequest(key, "de"), paid = `${invoice.description}. Paid: $${invoice.amount} ${invoice.currency}.`;
  return send(to, `Your ${site.brand} key and invoice ${invoice.number}`,
    `Your payment is confirmed. ${paid}\n\nYour API key:\n\n${key}\n\nInvoice ${invoice.number} (PDF): ${pdf}\n\nFirst request:\n${curl}\n\nDocs: ${site.url}/docs`,
    page("Your payment is confirmed", `<p>${paid}</p><p>Your API key:</p>${boxed(key)}
<p><a href="${pdf}" style="color:#0f172a">Download invoice ${invoice.number} (PDF)</a></p>
<p>First request:</p>${boxed(curl)}
<p><a href="${site.url}/docs" style="color:#0f172a">Read the docs</a></p>`));
}
