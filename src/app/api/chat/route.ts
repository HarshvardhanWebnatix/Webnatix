import { NextResponse } from "next/server";
import { SITE_CONFIG } from "@/lib/constants";
import { escapeTelegramHtml, sendTelegramMessage } from "@/lib/telegram";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface ChatRequestBody {
  messages?: ChatMessage[];
  pageUrl?: string;
}

const WEBNATIX_SYSTEM_PROMPT = `You are the official AI Assistant for Webnatix Technologies (https://webnatix.com), a custom software engineering and AI studio headquartered in Bengaluru, Karnataka, India.
Key Verified Facts:
- Experience & Scale: 8+ years in business, 60+ dedicated in-house engineers, 1,200+ delivered projects across 11+ global markets (US, UK, Europe, UAE, Australia, Singapore, New Zealand, Malaysia, Canada, Saudi Arabia, India).
- Core Guarantee: 100% client IP ownership, clean production architecture, SLA-backed post-launch support, and strict mutual NDA protection.
- Services: Custom Website & Web App Development (Next.js, React, Node.js, Laravel, Python), SaaS Product Engineering, AI & LLM Automation / Chatbots / Agents, Mobile App Development (iOS, Android, React Native, Flutter), Cloud & DevOps (AWS, Azure, GCP, Docker, Kubernetes), UI/UX Design, Dedicated Remote Developers, and E-Commerce / Custom Business Portals.
- Direct Contact: Email ${SITE_CONFIG.email}, Phone/WhatsApp ${SITE_CONFIG.phone}, Google Calendar booking ${SITE_CONFIG.meetingUrl}, Telegram Bot ${SITE_CONFIG.telegram}.
Keep responses concise (2-5 short sentences or clean bullet points), helpful, friendly, and conversion-oriented. When the user wants a custom quote, timeline, or callback, encourage them to share their name/email/requirements or click "Send to Team" or book a Google Calendar consultation.`;

/**
 * Built-in zero-cost Webnatix AI knowledge-base engine used when GEMINI_API_KEY
 * is not configured (or if external AI quota is unavailable).
 */
function buildKnowledgeBaseReply(userText: string): string {
  const q = userText.toLowerCase();

  if (/\b(hi|hello|hey|good morning|good afternoon|good evening|namaste)\b/.test(q) && q.length < 40) {
    return "Hello! 👋 Welcome to Webnatix Technologies. I can help you explore website, SaaS, mobile app, or AI development — estimate timelines, explain how we work, or connect you directly with our Bengaluru engineering team on Telegram. What are you looking to build?";
  }

  if (/(price|pricing|cost|budget|quote|estimate|how much|rate)/.test(q)) {
    return "Project pricing depends on scope and complexity:\n• Business & Marketing Websites: typically 2–4 weeks\n• Custom Web Apps / SaaS MVPs: typically 4–10 weeks\n• AI Automation, Portals & Mobile Apps: scoped after a quick technical discovery\n\nAll engagements include 100% IP ownership and milestone-based billing. Share your email or click 'Send Inquiry to Telegram' below and our architects will send a tailored estimate within 24 hours!";
  }

  if (/(website|web app|nextjs|react|ecommerce|shopify|wordpress|portal|dashboard|saas)/.test(q)) {
    return "Webnatix specializes in high-performance websites, custom portals, dashboards, and scalable SaaS platforms using Next.js, React, Node.js, Python, and modern cloud backends.\n\nWe handle UI/UX, full-stack engineering, payment/CRM integrations, SEO optimization, and deployment. Would you like a free technical roadmap or consultation for your project?";
  }

  if (/(ai|bot|chatbot|llm|automation|agent|rag|openai|gemini|telegram)/.test(q)) {
    return "We build production AI & automation systems — including custom website AI assistants, RAG knowledge bases, workflow automations, voice/chat agents, and Telegram/WhatsApp bots integrated directly with your CRM and databases.\n\nClick 'Send Inquiry to Telegram' below or book a call on our Google Calendar to scope your AI workflow!";
  }

  if (/(mobile|app|ios|android|flutter|react native)/.test(q)) {
    return "Our mobile team builds cross-platform iOS and Android apps with React Native & Flutter as well as native backends, real-time notifications, payments, and app store deployment. Tell us a bit about your app idea, or drop your contact details to schedule a scoping call.";
  }

  if (/(time|timeline|how long|duration|fast|launch|delivery)/.test(q)) {
    return "Typical delivery timelines at Webnatix:\n• High-converting marketing / corporate website: 2–4 weeks\n• Full-stack SaaS MVP or customer portal: 6–10 weeks\n• Dedicated engineering pod onboarding: within 5–7 business days\n\nShare your target launch date and requirements, and we'll map out sprints within 24 hours.";
  }

  if (/(contact|call|meeting|schedule|book|phone|whatsapp|email|location|where|office|india|bengaluru|bangalore)/.test(q)) {
    return `Webnatix Technologies is headquartered in Bengaluru, India, serving clients worldwide.\n• Phone / WhatsApp: ${SITE_CONFIG.phone}\n• Email: ${SITE_CONFIG.email}\n• Book a 30-min Google Calendar Call using the "Book Call" button above, or switch to the "Send Query" tab to message our team directly on Telegram!`;
  }

  if (/(hire|developer|dedicated|team|staff|career|job)/.test(q)) {
    return "With 60+ in-house engineers (Next.js, React, Python, AI/ML, Mobile & DevOps), you can either partner with us for turnkey project delivery or hire dedicated engineers with 100% IP ownership. Looking to hire a team for a project or apply for a role on /careers?";
  }

  return "Thanks for reaching out to Webnatix Technologies! We help businesses build custom websites, SaaS platforms, mobile apps, cloud architectures, and AI chatbots with 100% IP ownership.\n\nTell me more about what you want to build, or use the 'Send Query' tab above to notify our Bengaluru engineering team directly on Telegram for a 24h technical proposal.";
}

async function generateGeminiReply(messages: ChatMessage[]): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  try {
    const contents = messages.slice(-8).map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: WEBNATIX_SYSTEM_PROMPT }] },
          contents,
          generationConfig: {
            maxOutputTokens: 320,
            temperature: 0.5,
          },
        }),
      }
    );

    if (!res.ok) return null;
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    return reply || null;
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ChatRequestBody;
    const messages = Array.isArray(body.messages) ? body.messages : [];
    const lastUserMessage = [...messages].reverse().find((m) => m.role === "user")?.content?.trim() || "";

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
      const alertLines = [
        `💬 <b>Live Website AI Chat Lead — Webnatix</b>`,
        "",
        `<b>Visitor Message:</b>`,
        escapeTelegramHtml(lastUserMessage),
      ];
      if (body.pageUrl) {
        alertLines.push("", `<b>Page:</b> ${escapeTelegramHtml(body.pageUrl)}`);
      }
      const sent = await sendTelegramMessage(alertLines.join("\n"));
      forwardedToTelegram = sent.ok;
    }

    const aiReply = (await generateGeminiReply(messages)) || buildKnowledgeBaseReply(lastUserMessage);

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
