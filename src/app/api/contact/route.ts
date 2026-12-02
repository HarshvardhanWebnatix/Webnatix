import { NextResponse } from "next/server";
import { getCountryByIso } from "@/lib/countryCodes";
import { escapeTelegramHtml, sendTelegramMessage } from "@/lib/telegram";
import { sendLeadEmail } from "@/lib/email";

interface ContactPayload {
  source?: string;
  name?: string;
  email?: string;
  phone?: string;
  countryCode?: string;
  message?: string;
  protectNda?: boolean;
  fileName?: string | null;
  pageUrl?: string;
  // Careers-specific fields
  jobTitle?: string;
  department?: string;
  linkedin?: string;
  experience?: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ContactPayload;

    const name = body.name?.trim() || "";
    const email = body.email?.trim() || "";
    const phone = body.phone?.trim() || "";
    const message = body.message?.trim() || "";

    if (!name || !email) {
      return NextResponse.json(
        { ok: false, error: "Please provide your name and email address." },
        { status: 400 }
      );
    }

    const country = body.countryCode ? getCountryByIso(body.countryCode) : null;
    const formattedPhone = phone
      ? country
        ? `${country.dial} ${phone} (${country.name})`
        : phone
      : "Not provided";

    const timestamp = new Date().toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "medium",
      timeStyle: "short",
    });

    const sourceLabel = body.source || "Website Form";
    const subject = body.jobTitle
      ? `Job Application: ${body.jobTitle} — ${name}`
      : `New Website Lead: ${name} (${sourceLabel})`;

    const structuredFields: Array<{ label: string; value: string }> = [
      { label: "Source", value: sourceLabel },
      { label: "Name", value: name },
      { label: "Email", value: email },
      { label: "Phone", value: formattedPhone },
    ];

    if (body.jobTitle) {
      structuredFields.push({ label: "Role", value: body.jobTitle });
      if (body.department) structuredFields.push({ label: "Department", value: body.department });
      if (body.experience) structuredFields.push({ label: "Experience", value: body.experience });
      if (body.linkedin) structuredFields.push({ label: "Profile URL", value: body.linkedin });
    } else {
      if (typeof body.protectNda === "boolean") {
        structuredFields.push({
          label: "Mutual NDA",
          value: body.protectNda ? "Yes (Requested)" : "No",
        });
      }
      if (body.fileName) {
        structuredFields.push({ label: "Attached File", value: body.fileName });
      }
    }

    if (body.pageUrl) {
      structuredFields.push({ label: "Page URL", value: body.pageUrl });
    }
    structuredFields.push({ label: "Time (IST)", value: timestamp });

    const telegramLines = [
      body.jobTitle
        ? `🧑‍💻 <b>New Job Application — Webnatix Careers</b>`
        : `🚀 <b>New Website Inquiry — Webnatix Technologies</b>`,
      "",
      ...structuredFields.map(
        (f) => `<b>${escapeTelegramHtml(f.label)}:</b> ${escapeTelegramHtml(f.value)}`
      ),
    ];

    if (message && !body.jobTitle) {
      telegramLines.push("", `<b>Project Brief / Query:</b>`, escapeTelegramHtml(message));
    }

    // Send simultaneously to info@webnatix.com email & Telegram @Webnatx_bot
    const [emailResult, telegramResult] = await Promise.all([
      sendLeadEmail({
        subject,
        replyTo: email,
        fields: structuredFields,
        bodyText: message || undefined,
      }),
      sendTelegramMessage(telegramLines.join("\n")),
    ]);

    if (!emailResult.ok) {
      console.warn("[/api/contact] Email delivery note:", emailResult.error);
    }
    if (!telegramResult.ok) {
      console.warn("[/api/contact] Telegram delivery note:", telegramResult.error);
    }

    if (!emailResult.ok && !telegramResult.ok) {
      return NextResponse.json(
        {
          ok: false,
          error:
            telegramResult.error ||
            emailResult.error ||
            "No notification channel is configured yet.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      delivered: {
        email: emailResult.ok,
        telegram: telegramResult.ok,
      },
      message: "Inquiry received by Webnatix Technologies.",
    });
  } catch (error) {
    console.error("[/api/contact] Request error:", error);
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
