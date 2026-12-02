import { NextResponse } from "next/server";
import { escapeTelegramHtml, sendTelegramMessage } from "@/lib/telegram";
import { sendLeadEmail } from "@/lib/email";
import {
  buildFullWebnatixSystemPrompt,
  findBestOfflineMatch,
} from "@/lib/webnatixKnowledge";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface ChatRequestBody {
  messages?: ChatMessage[];
  pageUrl?: string;
}

const SYSTEM_PROMPT = buildFullWebnatixSystemPrompt();

const PREFERRED_MODELS = [
  "gemini-3.1-flash-lite",
  "gemini-flash-lite-latest",
  "gemini-flash-latest",
  "gemini-3.1-flash-lite-preview",
  "gemini-3-flash-preview",
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
];

let cachedWorkingModel: string | null = null;
let cachedAt = 0;

/** Pick the fastest free-tier Flash model enabled on this Google AI Studio API key. */
async function resolveWorkingGeminiModel(apiKey: string): Promise<string[]> {
  if (process.env.GEMINI_MODEL?.trim()) {
    return [process.env.GEMINI_MODEL.trim()];
  }

  if (cachedWorkingModel && Date.now() - cachedAt < 3600_000) {
    return [cachedWorkingModel, ...PREFERRED_MODELS.filter((m) => m !== cachedWorkingModel)];
  }

  try {
    const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models", {
      headers: { "x-goog-api-key": apiKey },
    });
    if (res.ok) {
      const data = (await res.json()) as {
        models?: Array<{ name?: string; supportedGenerationMethods?: string[] }>;
      };
      const available = (data.models || [])
        .filter((m) => m.supportedGenerationMethods?.includes("generateContent"))
        .map((m) => (m.name || "").replace(/^models\//, ""))
        .filter((name) => name.includes("flash") && !name.includes("image") && !name.includes("tts"));

      const prioritized = [
        ...PREFERRED_MODELS.filter((m) => available.includes(m)),
        ...available.filter((m) => !PREFERRED_MODELS.includes(m)),
      ];

      if (prioritized.length > 0) {
        return prioritized.slice(0, 6);
      }
    }
  } catch {
    // Fall back to default ordered candidates
  }

  return PREFERRED_MODELS.slice(0, 4);
}

async function generateGeminiReply(messages: ChatMessage[]): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const contents = messages.slice(-10).map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));

  const candidateModels = await resolveWorkingGeminiModel(apiKey);

  for (const model of candidateModels) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
            contents,
            generationConfig: {
              maxOutputTokens: 450,
              temperature: 0.4,
            },
          }),
        }
      );

      if (!res.ok) continue;

      const data = (await res.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      const reply = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      if (reply) {
        cachedWorkingModel = model;
        cachedAt = Date.now();
        return reply;
      }
    } catch {
      continue;
    }
  }

  return null;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ChatRequestBody;
    const messages = Array.isArray(body.messages) ? body.messages : [];
    const lastUserMessage =
      [...messages].reverse().find((m) => m.role === "user")?.content?.trim() || "";

    if (!lastUserMessage) {
      return NextResponse.json(
        { ok: false, error: "Message cannot be empty." },
        { status: 400 }
      );
    }

    // Auto-forward to Telegram if the visitor dropped an email or phone number in chat
    const hasEmail = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(lastUserMessage);
    const hasPhone = /(?:\+?\d[\d\s-]{7,}\d)/.test(lastUserMessage);
    let forwardedToTelegram = false;

    if (hasEmail || hasPhone) {
      const emailMatch = lastUserMessage.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
      const alertLines = [
        `💬 <b>Live Website AI Chat Lead — Webnatix</b>`,
        "",
        `<b>Visitor Message:</b>`,
        escapeTelegramHtml(lastUserMessage),
      ];
      if (body.pageUrl) {
        alertLines.push("", `<b>Page:</b> ${escapeTelegramHtml(body.pageUrl)}`);
      }
      const [tgSent] = await Promise.all([
        sendTelegramMessage(alertLines.join("\n")),
        sendLeadEmail({
          subject: "Live Website AI Chat Lead — Webnatix",
          replyTo: emailMatch?.[0],
          fields: [
            { label: "Source", value: "Floating AI Chat" },
            { label: "Page URL", value: body.pageUrl || "Not captured" },
          ],
          bodyText: lastUserMessage,
        }),
      ]);
      forwardedToTelegram = tgSent.ok;
    }

    const aiReply =
      (await generateGeminiReply(messages)) || findBestOfflineMatch(lastUserMessage);

    return NextResponse.json({
      ok: true,
      reply: aiReply,
      forwardedToTelegram,
    });
  } catch (error) {
    console.error("[/api/chat] Error:", error);
    return NextResponse.json(
      { ok: false, error: "Unable to process chat request." },
      { status: 400 }
    );
  }
}
