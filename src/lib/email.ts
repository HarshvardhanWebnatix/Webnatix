import nodemailer from "nodemailer";
import { SITE_CONFIG } from "@/lib/constants";
import { escapeTelegramHtml } from "@/lib/telegram";

export interface LeadEmailPayload {
  subject: string;
  replyTo?: string;
  fields: Array<{ label: string; value: string }>;
  bodyText?: string;
}

export interface EmailSendResult {
  ok: boolean;
  configured: boolean;
  error?: string;
}

function buildHtmlEmail(payload: LeadEmailPayload): string {
  const rows = payload.fields
    .map(
      (f) => `
        <tr>
          <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;font-weight:700;color:#334155;width:150px;vertical-align:top;">${escapeTelegramHtml(f.label)}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;color:#0f172a;">${escapeTelegramHtml(f.value)}</td>
        </tr>`
    )
    .join("");

  const bodySection = payload.bodyText
    ? `
      <div style="margin-top:16px;padding:14px 16px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;">
        <div style="font-size:12px;font-weight:700;text-transform:uppercase;color:#475569;margin-bottom:6px;">Message / Brief</div>
        <div style="font-size:14px;line-height:1.6;color:#0f172a;white-space:pre-line;">${escapeTelegramHtml(payload.bodyText)}</div>
      </div>`
    : "";

  return `
    <div style="font-family:Arial,Helvetica,sans-serif;max-width:620px;margin:0 auto;padding:20px;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;">
      <div style="padding-bottom:12px;border-bottom:2px solid #0066cc;margin-bottom:16px;">
        <div style="font-size:12px;font-weight:700;color:#0066cc;text-transform:uppercase;letter-spacing:0.06em;">Webnatix Technologies</div>
        <h2 style="margin:4px 0 0;font-size:18px;color:#0f172a;">${escapeTelegramHtml(payload.subject)}</h2>
      </div>
      <table style="width:100%;border-collapse:collapse;font-size:13px;">
        ${rows}
      </table>
      ${bodySection}
      <p style="margin-top:18px;font-size:11px;color:#64748b;">
        Reply directly to this email to respond to the visitor. Sent automatically from ${escapeTelegramHtml(SITE_CONFIG.url)}.
      </p>
    </div>
  `;
}

function buildPlainTextEmail(payload: LeadEmailPayload): string {
  const lines = [
    payload.subject,
    "----------------------------------------",
    ...payload.fields.map((f) => `${f.label}: ${f.value}`),
  ];
  if (payload.bodyText) {
    lines.push("", "Message / Brief:", payload.bodyText);
  }
  return lines.join("\n");
}

/**
 * Send a structured lead/application email to info@webnatix.com (or LEAD_TO_EMAIL)
 * via Google Workspace/Gmail SMTP (SMTP_PASS) or Resend API (RESEND_API_KEY).
 */
export async function sendLeadEmail(payload: LeadEmailPayload): Promise<EmailSendResult> {
  const toEmail = (process.env.LEAD_TO_EMAIL || SITE_CONFIG.email).trim();
  const smtpUser = (process.env.SMTP_USER || toEmail).trim();
  const smtpPass = (process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD || "").trim();
  const smtpHost = (process.env.SMTP_HOST || "smtp.gmail.com").trim();
  const smtpPort = Number(process.env.SMTP_PORT || "465");
  const resendKey = (process.env.RESEND_API_KEY || "").trim();

  const html = buildHtmlEmail(payload);
  const text = buildPlainTextEmail(payload);

  // 1. Prefer Google Workspace / custom SMTP when credentials are provided
  if (smtpPass) {
    try {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });

      await transporter.sendMail({
        from: `"Webnatix Website" <${smtpUser}>`,
        to: toEmail,
        replyTo: payload.replyTo || undefined,
        subject: payload.subject,
        text,
        html,
      });

      return { ok: true, configured: true };
    } catch (error) {
      return {
        ok: false,
        configured: true,
        error: error instanceof Error ? error.message : "SMTP email delivery failed",
      };
    }
  }

  // 2. Fallback to Resend HTTP API if configured
  if (resendKey) {
    try {
      const fromAddress = (process.env.RESEND_FROM || "Webnatix Website <onboarding@resend.dev>").trim();
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${resendKey}`,
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [toEmail],
          reply_to: payload.replyTo || undefined,
          subject: payload.subject,
          text,
          html,
        }),
      });

      if (!res.ok) {
        const errText = await res.text();
        return { ok: false, configured: true, error: errText || `Resend status ${res.status}` };
      }

      return { ok: true, configured: true };
    } catch (error) {
      return {
        ok: false,
        configured: true,
        error: error instanceof Error ? error.message : "Resend delivery failed",
      };
    }
  }

  return {
    ok: false,
    configured: false,
    error: "Email delivery env vars (SMTP_PASS or RESEND_API_KEY) are not configured.",
  };
}
