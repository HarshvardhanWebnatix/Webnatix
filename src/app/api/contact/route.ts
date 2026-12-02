import { NextResponse } from "next/server";
import { getCountryByIso } from "@/lib/countryCodes";
import { escapeTelegramHtml, sendTelegramMessage } from "@/lib/telegram";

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

    const lines: string[] = [
      body.jobTitle
        ? `🧑‍💻 <b>New Job Application — Webnatix Careers</b>`
        : `🚀 <b>New Website Inquiry — Webnatix Technologies</b>`,
      "",
      `<b>Source:</b> ${escapeTelegramHtml(body.source || "Website Form")}`,
      `<b>Name:</b> ${escapeTelegramHtml(name)}`,
      `<b>Email:</b> ${escapeTelegramHtml(email)}`,
      `<b>Phone:</b> ${escapeTelegramHtml(formattedPhone)}`,
    ];

    if (body.jobTitle) {
      lines.push(`<b>Role:</b> ${escapeTelegramHtml(body.jobTitle)}`);
      if (body.department) {
        lines.push(`<b>Department:</b> ${escapeTelegramHtml(body.department)}`);
      }
      if (body.experience) {
        lines.push(`<b>Experience:</b> ${escapeTelegramHtml(body.experience)}`);
      }
      if (body.linkedin) {
        lines.push(`<b>Profile:</b> ${escapeTelegramHtml(body.linkedin)}`);
      }
    } else {
      if (typeof body.protectNda === "boolean") {
        lines.push(`<b>Mutual NDA:</b> ${body.protectNda ? "Yes (Requested)" : "No"}`);
      }
      if (body.fileName) {
        lines.push(`<b>Attached File:</b> ${escapeTelegramHtml(body.fileName)}`);
      }
      if (message) {
        lines.push("", `<b>Project Brief / Query:</b>`, escapeTelegramHtml(message));
      }
    }

    if (body.pageUrl) {
      lines.push("", `<b>Page:</b> ${escapeTelegramHtml(body.pageUrl)}`);
    }

    const timestamp = new Date().toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "medium",
      timeStyle: "short",
    });
    lines.push(`<b>Time (IST):</b> ${escapeTelegramHtml(timestamp)}`);

    const result = await sendTelegramMessage(lines.join("\n"));

    if (!result.ok) {
      console.error("[/api/contact] Telegram delivery error:", result.error);
      return NextResponse.json(
        { ok: false, error: result.error || "Unable to send inquiry right now." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      message: "Inquiry delivered to Webnatix Technologies on Telegram.",
    });
  } catch (error) {
    console.error("[/api/contact] Request error:", error);
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
