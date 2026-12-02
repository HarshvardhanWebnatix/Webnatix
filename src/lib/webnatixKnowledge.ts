import crawledDataJson from "@/data/webnatix-crawled-data.json";
import { SERVICES, SITE_CONFIG, STATS, TESTIMONIALS } from "@/lib/constants";

interface CrawledPageEntry {
  slug?: string;
  category?: string;
  title?: string;
  description?: string;
  badges?: string[];
  overview?: {
    heading?: string;
    paragraphs?: string[];
    keyTakeaway?: string;
  };
  servicesGrid?: {
    heading?: string;
    items?: Array<{ title?: string; description?: string }>;
  };
  faqs?: Array<{ question?: string; answer?: string }>;
}

const CRAWLED_PAGES = crawledDataJson as Record<string, CrawledPageEntry>;

export interface KnowledgeDoc {
  id: string;
  title: string;
  category: string;
  summary: string;
  urlPath: string;
  keywords: string;
}

/** Build structured knowledge documents from every service, industry, and tech page on Webnatix. */
export function getWebnatixKnowledgeDocs(): KnowledgeDoc[] {
  const docs: KnowledgeDoc[] = [];

  for (const svc of SERVICES) {
    docs.push({
      id: `service-${svc.id}`,
      title: svc.title,
      category: "Core Service",
      summary: `${svc.description} Key capabilities: ${svc.tags.join(", ")}.`,
      urlPath: `/services/${svc.id}`,
      keywords: `${svc.id} ${svc.title} ${svc.description} ${svc.tags.join(" ")}`.toLowerCase(),
    });
  }

  for (const [slug, page] of Object.entries(CRAWLED_PAGES)) {
    const title = page.title || slug;
    const category = page.category || "Page";
    const serviceTitles =
      page.servicesGrid?.items
        ?.map((i) => i.title)
        .filter(Boolean)
        .slice(0, 6)
        .join(", ") || "";
    const faqSummary =
      page.faqs
        ?.slice(0, 2)
        .map((f) => `${f.question} ${f.answer}`)
        .join(" ") || "";

    const baseRoute =
      category === "INDUSTRY SOLUTIONS"
        ? `/industries/${slug}`
        : `/services/${slug}`;

    const summaryParts = [
      page.description || "",
      page.overview?.keyTakeaway || "",
      serviceTitles ? `Key offerings: ${serviceTitles}.` : "",
      faqSummary ? `FAQs: ${faqSummary}` : "",
    ].filter(Boolean);

    docs.push({
      id: `page-${slug}`,
      title,
      category,
      summary: summaryParts.join(" "),
      urlPath: baseRoute,
      keywords: `${slug} ${title} ${category} ${summaryParts.join(" ")}`.toLowerCase(),
    });
  }

  return docs;
}

/** Build a compact, full-site knowledge prompt for Gemini LLM calls. */
export function buildFullWebnatixSystemPrompt(): string {
  const docs = getWebnatixKnowledgeDocs();

  const statsLine = STATS.map((s) => `${s.value} ${s.label}`).join(" | ");
  const servicesList = SERVICES.map(
    (s) => `- ${s.title} (/services/${s.id}): ${s.description} [${s.tags.join(", ")}]`
  ).join("\n");

  const pagesCatalog = Object.entries(CRAWLED_PAGES)
    .map(([slug, p]) => {
      const subItems =
        p.servicesGrid?.items
          ?.map((i) => i.title)
          .filter(Boolean)
          .slice(0, 4)
          .join(", ") || "";
      return `- [${slug}] ${p.title}: ${p.description || ""}${subItems ? ` (Capabilities: ${subItems})` : ""}`;
    })
    .join("\n");

  const reviewsLine = TESTIMONIALS.map(
    (t) => `- ${t.name} (${t.role}): "${t.content}"`
  ).join("\n");

  return `You are the official AI Assistant for ${SITE_CONFIG.name} (${SITE_CONFIG.url}), a custom software engineering, cloud, data, and AI studio headquartered in Bengaluru, Karnataka, India.

COMPANY FACTS & METRICS:
- Headquarters: Bengaluru, Karnataka, India (India Tech HQ & Global Delivery Center, serving clients across US, UK, Europe, UAE, Australia, Singapore, New Zealand, Malaysia, Canada, Saudi Arabia, India)
- Track Record: ${statsLine}
- Core Promises: 100% Client IP & source code ownership from day one, strict mutual NDA protection, fixed-scope or dedicated pod engagement models, agile bi-weekly sprint delivery, 24h consultation turnaround.
- Site Navigation Routes: Services (/services), Case Studies (/work), About Us (/about), Process (/process), Industries (/industries), Technologies (/technologies), Careers (/careers — all India roles), Contact (/contact).
- Direct Channels: Email ${SITE_CONFIG.email} | Phone/WhatsApp ${SITE_CONFIG.phone} | Book Meeting: ${SITE_CONFIG.meetingUrl}

CORE SERVICES (${SERVICES.length} pillars):
${servicesList}

COMPLETE PAGE CATALOG (${docs.length} entries across Services, Technologies & Industries):
${pagesCatalog}

CLIENT TESTIMONIALS:
${reviewsLine}

INSTRUCTIONS:
- Answer any user question accurately, thoroughly, and concisely using ONLY the Webnatix facts above (do not invent unverified office addresses, certifications, or prices).
- Act natively as Webnatix Technologies' own official AI Assistant. NEVER mention Telegram, internal bots, or backend notification tools to visitors.
- For pricing questions: explain that Webnatix quotes custom milestone pricing or dedicated team rates after scoping requirements (typically 2–4 weeks for websites, 6–10 weeks for SaaS/MVPs), with 100% IP ownership included.
- Encourage visitors looking for quotes, demos, or architecture calls to book via the Google Calendar link (${SITE_CONFIG.meetingUrl}), switch to the "Send Query" tab to submit their project brief, email ${SITE_CONFIG.email}, or leave their email/phone right here in chat.`;
}

const STOP_WORDS = new Set([
  "the", "and", "for", "you", "your", "are", "with", "what", "how", "can",
  "does", "about", "tell", "webnatix", "where", "page", "this", "that",
  "company", "want", "build", "make", "need", "have", "from", "site", "website",
]);

/** Smart keyword search fallback across all Webnatix pages if Gemini API is unavailable. */
export function findBestOfflineMatch(userQuery: string): string {
  const q = userQuery.toLowerCase();
  const docs = getWebnatixKnowledgeDocs();

  if (/\b(hi|hello|hey|good morning|good afternoon|good evening|namaste)\b/.test(q) && q.length < 35) {
    return `Hello! 👋 Welcome to ${SITE_CONFIG.name}. I can help with all of our services across custom websites, SaaS, AI & ML, mobile apps, cloud, CRM (Salesforce/Zoho/HubSpot), e-commerce, and industry solutions.\n\nAsk me anything about what we build, or switch to the "Send Query" tab to share your requirements with our Bengaluru engineering team!`;
  }

  if (/(about us|who are you|about webnatix|office|location|bengaluru|bangalore|india|team size|how old|years)/.test(q)) {
    return `You can visit our About Us page at /about (${SITE_CONFIG.url}/about).\n\n${SITE_CONFIG.name} is headquartered in Bengaluru, Karnataka, India with 8+ years of experience, 60+ full-time engineers, and 1,200+ completed projects globally (with 100% client IP ownership).\n• Case Studies: /work\n• Delivery Process: /process\n• Careers (India): /careers\n• Contact Us: /contact (${SITE_CONFIG.email} · ${SITE_CONFIG.phone})`;
  }

  if (/(price|pricing|cost|budget|quote|estimate|how much|rate|timeline|how long)/.test(q)) {
    return "Project timelines & pricing at Webnatix are milestone-based and tailored to your scope:\n• Marketing / Business Websites: typically 2–4 weeks\n• Custom Web Apps / SaaS MVPs: typically 6–10 weeks\n• Dedicated Engineering Pods: onboarded in 5–7 business days with 100% IP ownership.\n\nShare your requirements in the 'Send Query' tab and our team will send a tailored estimate within 24 hours!";
  }

  if (/(contact|call|meeting|schedule|book|phone|whatsapp|email|reach)/.test(q)) {
    return `Reach ${SITE_CONFIG.name} anytime via /contact:\n• Email: ${SITE_CONFIG.email}\n• Phone / WhatsApp: ${SITE_CONFIG.phone}\n• Book a 30-min Google Calendar Call: ${SITE_CONFIG.meetingUrl}`;
  }

  if (/(game|gaming|windows software|desktop software|unity|unreal)/.test(q)) {
    return `Webnatix builds custom software, gaming platforms (/casino-game-development, /sportsbook-platform), and cross-platform/desktop applications tailored to your exact specs.\n\nSwitch to the "Send Query" tab to share your Windows gaming software requirements with our Bengaluru engineering team, or book a call at ${SITE_CONFIG.meetingUrl}.`;
  }

  const tokens = q
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));

  let bestDoc: KnowledgeDoc | null = null;
  let bestScore = 0;

  for (const doc of docs) {
    let score = 0;
    const titleLower = doc.title.toLowerCase();
    for (const token of tokens) {
      if (titleLower.includes(token)) score += 4;
      if (doc.id.toLowerCase().includes(token)) score += 3;
      if (doc.keywords.includes(token)) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      bestDoc = doc;
    }
  }

  if (bestDoc && bestScore >= 4) {
    return `${bestDoc.title} (${bestDoc.urlPath})\n${bestDoc.summary}\n\nWant a tailored scope or estimate? Switch to the "Send Query" tab to connect with our Bengaluru team, or book a call at ${SITE_CONFIG.meetingUrl}.`;
  }

  return `${SITE_CONFIG.name} delivers Custom Software, Websites (Next.js, React, WordPress, Shopify), SaaS Platforms, Mobile Apps (iOS, Android, React Native, Flutter), AI & Automation, Cloud/DevOps, Data Analytics, and CRM Solutions from Bengaluru, India.\n\nKey pages: /about · /services · /industries · /technologies · /work · /careers · /contact\nTell me specifically what you want to build (or share your email/phone here to request a consultation).`;
}
