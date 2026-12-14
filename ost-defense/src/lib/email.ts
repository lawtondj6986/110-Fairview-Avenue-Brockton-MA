import { db } from "./db";
import { ADDRESS_ONE_LINE, SITE } from "./site";

type SendInput = {
  to: string | string[];
  subject: string;
  /** Plain text body. The HTML part is derived from it (escaped). */
  text: string;
  leadId?: string;
  replyTo?: string;
};

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function linkify(escaped: string): string {
  return escaped.replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" style="color:#8f9068">$1</a>');
}

function renderHtml(text: string): string {
  const body = linkify(escapeHtml(text)).replace(/\n/g, "<br>");
  return `<!doctype html><html><body style="margin:0;background:#0a0b09;padding:24px;font-family:Arial,Helvetica,sans-serif">
<table role="presentation" width="100%" style="max-width:600px;margin:0 auto;background:#11130f;border:1px solid #2a2e24">
<tr><td style="padding:20px 24px;border-bottom:2px solid #c8242b;color:#a3a47c;font-size:18px;font-weight:bold;letter-spacing:3px">OST DEFENSE</td></tr>
<tr><td style="padding:24px;color:#d6d5bf;font-size:15px;line-height:1.6">${body}</td></tr>
<tr><td style="padding:16px 24px;border-top:1px solid #2a2e24;color:#8b8d78;font-size:12px;line-height:1.5">
${escapeHtml(SITE.name)} · ${escapeHtml(ADDRESS_ONE_LINE)} · ${escapeHtml(SITE.phone)}<br>
Firearms are never shipped to individuals. All transfers are completed in person at our licensed premises.
</td></tr></table></body></html>`;
}

/**
 * Sends a transactional email and records it in the Outbox (EmailLog).
 * Without RESEND_API_KEY the message is logged to the console instead, so the
 * whole lead workflow is exercisable in development. Never throws.
 */
export async function sendEmail(input: SendInput): Promise<boolean> {
  const recipients = (Array.isArray(input.to) ? input.to : [input.to]).filter(Boolean);
  if (recipients.length === 0) return false;

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM ?? "OST Defense <no-reply@example.com>";
  let status = "logged";
  let provider = "console";
  let error: string | undefined;

  if (apiKey) {
    provider = "resend";
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from,
          to: recipients,
          subject: input.subject,
          text: input.text,
          html: renderHtml(input.text),
          ...(input.replyTo ? { reply_to: input.replyTo } : {}),
        }),
        signal: AbortSignal.timeout(10_000),
      });
      if (res.ok) status = "sent";
      else {
        status = "failed";
        error = `HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`;
      }
    } catch (err) {
      status = "failed";
      error = err instanceof Error ? err.message : String(err);
    }
  } else {
    console.info(`\n[email:console] To: ${recipients.join(", ")}\nSubject: ${input.subject}\n\n${input.text}\n`);
  }

  try {
    await db.emailLog.create({
      data: {
        toAddress: recipients.join(", "),
        subject: input.subject,
        body: input.text,
        provider,
        status,
        error,
        leadId: input.leadId,
      },
    });
  } catch (err) {
    console.error("[email] failed to record outbox entry", err);
  }
  if (status === "failed") console.error("[email] delivery failed:", error);
  return status !== "failed";
}
