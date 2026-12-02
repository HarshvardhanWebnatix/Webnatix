"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Send,
  Sparkles,
  Calendar,
  ExternalLink,
  Check,
  Loader2,
  Bot,
  User,
  MessageCircle,
} from "lucide-react";
import { SITE_CONFIG } from "@/lib/constants";
import { PhoneInput } from "@/components/ui/CountryCodeSelect";
import { submitLead } from "@/lib/submitLead";
import { AiOrbLoader } from "@/components/ui/AiOrbLoader";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  forwardedToTelegram?: boolean;
}

const TOKEN_REGEX = /(\*\*[^*]+\*\*|\[[^\]]+\]\(https?:\/\/[^)]+\)|https?:\/\/[^\s),.;]+)/g;

function renderFormattedMessage(text: string, isUser: boolean) {
  const parts = text.split(TOKEN_REGEX);
  const linkClass = isUser
    ? "underline font-semibold text-white hover:text-sky-100"
    : "underline font-semibold text-[#0066cc] hover:text-[#004c99]";

  return parts.map((part, idx) => {
    if (!part) return null;

    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-bold">
          {part.slice(2, -2)}
        </strong>
      );
    }

    const mdLink = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/);
    if (mdLink) {
      return (
        <a
          key={idx}
          href={mdLink[2]}
          target="_blank"
          rel="noreferrer"
          className={linkClass}
        >
          {mdLink[1]}
        </a>
      );
    }

    if (/^https?:\/\/\S+$/.test(part)) {
      return (
        <a
          key={idx}
          href={part}
          target="_blank"
          rel="noreferrer"
          className={linkClass}
        >
          {part}
        </a>
      );
    }

    return <span key={idx}>{part}</span>;
  });
}

const QUICK_PROMPTS = [
  "Website / SaaS pricing & timeline?",
  "Build an AI chatbot for my business",
  "Mobile app or cloud development",
  "How do we start a project?",
];

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    role: "assistant",
    content:
      "Hi! I'm Webnatix AI Assistant. Ask me about websites, SaaS, mobile apps, AI engineering, or timelines — or switch to 'Send Query' to connect directly with our Bengaluru team.",
  },
];

export function TelegramChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"ai" | "lead">("ai");

  // AI chat state
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [inputValue, setInputValue] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const scrollEndRef = useRef<HTMLDivElement>(null);

  // Direct Telegram lead form state
  const [leadForm, setLeadForm] = useState({
    name: "",
    email: "",
    countryCode: "IN",
    phone: "",
    message: "",
  });
  const [isSendingLead, setIsSendingLead] = useState(false);
  const [leadSent, setLeadSent] = useState(false);
  const [leadError, setLeadError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && activeTab === "ai") {
      scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen, activeTab]);

  const sendChatMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isThinking) return;

    const nextMessages: ChatMessage[] = [
      ...messages,
      { role: "user", content: trimmed },
    ];
    setMessages(nextMessages);
    setInputValue("");
    setIsThinking(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages,
          pageUrl: typeof window !== "undefined" ? window.location.href : "",
        }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        reply?: string;
        forwardedToTelegram?: boolean;
        error?: string;
      };

      const replyText =
        data.reply ||
        "Thanks for your message! Switch to the 'Send Query' tab above or book a call to connect with our engineering team directly.";

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: replyText,
          forwardedToTelegram: Boolean(data.forwardedToTelegram),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `Connection interrupted. You can email ${SITE_CONFIG.email} or call/WhatsApp ${SITE_CONFIG.phone}.`,
        },
      ]);
    } finally {
      setIsThinking(false);
    }
  };

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendChatMessage(inputValue);
  };

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSendingLead) return;
    setLeadError(null);
    setIsSendingLead(true);

    const result = await submitLead({
      source: "Floating AI Assistant Widget",
      name: leadForm.name,
      email: leadForm.email,
      countryCode: leadForm.countryCode,
      phone: leadForm.phone,
      message: leadForm.message,
      protectNda: true,
    });

    setIsSendingLead(false);
    if (!result.ok) {
      setLeadError(
        result.error || `Could not send message. Please try WhatsApp (${SITE_CONFIG.phone}) or email ${SITE_CONFIG.email}.`
      );
      return;
    }

    setLeadSent(true);
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex flex-col items-end">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="mb-3 w-[calc(100vw-2rem)] sm:w-[390px] max-h-[82vh] flex flex-col rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-[#0a1628] via-[#0d2240] to-[#0052a3] px-4 py-3.5 text-white shrink-0">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                    <Sparkles size={17} className="text-sky-300" />
                  </div>
                  <div>
                    <div className="text-xs font-extrabold tracking-tight flex items-center gap-1.5">
                      <span>Webnatix AI Assistant</span>
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    </div>
                    <div className="text-[10px] text-sky-200/90">
                      Custom Engineering &amp; Project Scoping
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close assistant"
                  className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X size={15} />
                </button>
              </div>

              {/* Mode Switcher + Quick Links */}
              <div className="mt-3 flex items-center justify-between gap-2">
                <div className="flex rounded-lg bg-white/10 p-0.5 text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => setActiveTab("ai")}
                    className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                      activeTab === "ai"
                        ? "bg-white text-slate-900 shadow-xs"
                        : "text-white/80 hover:text-white"
                    }`}
                  >
                    AI Chat
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("lead")}
                    className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                      activeTab === "lead"
                        ? "bg-white text-slate-900 shadow-xs"
                        : "text-white/80 hover:text-white"
                    }`}
                  >
                    Send Query
                  </button>
                </div>

                <div className="flex items-center gap-1.5 text-[10px] font-bold">
                  <a
                    href={SITE_CONFIG.meetingUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-md bg-white/10 hover:bg-white/20 px-2 py-1 text-white transition-colors"
                  >
                    <Calendar size={11} className="text-sky-300" />
                    <span>Book Call</span>
                  </a>
                  <a
                    href={SITE_CONFIG.whatsapp}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-md bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-300/30 px-2 py-1 text-white transition-colors"
                  >
                    <MessageCircle size={11} className="text-emerald-300" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Body */}
            {activeTab === "ai" ? (
              <>
                <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-slate-50/70 min-h-[260px] max-h-[360px]">
                  {messages.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`flex items-start gap-2 ${
                        msg.role === "user" ? "flex-row-reverse" : "flex-row"
                      }`}
                    >
                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                          msg.role === "user"
                            ? "bg-[#0066cc] text-white"
                            : "bg-slate-200 text-slate-700"
                        }`}
                      >
                        {msg.role === "user" ? <User size={12} /> : <Bot size={13} />}
                      </div>
                      <div
                        className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line shadow-2xs ${
                          msg.role === "user"
                            ? "bg-[#0066cc] text-white rounded-tr-xs"
                            : "bg-white border border-slate-200 text-slate-700 rounded-tl-xs"
                        }`}
                      >
                        {renderFormattedMessage(msg.content, msg.role === "user")}
                        {msg.forwardedToTelegram && (
                          <div className="mt-2 pt-1.5 border-t border-slate-100 flex items-center gap-1 text-[10px] font-semibold text-emerald-600">
                            <Check size={11} />
                            <span>Shared with Webnatix engineering team</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}

                  {isThinking && (
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <AiOrbLoader label="" sizePx={24} />
                      <span className="bg-white border border-slate-200 rounded-2xl px-3 py-2 text-[11px]">
                        Generating...
                      </span>
                    </div>
                  )}

                  {/* Quick Prompt Chips on fresh chat */}
                  {messages.length === 1 && !isThinking && (
                    <div className="pt-1 flex flex-wrap gap-1.5">
                      {QUICK_PROMPTS.map((prompt) => (
                        <button
                          key={prompt}
                          type="button"
                          onClick={() => void sendChatMessage(prompt)}
                          className="text-[11px] font-medium text-[#0066cc] bg-blue-50 hover:bg-blue-100 border border-blue-200/80 rounded-full px-2.5 py-1 transition-colors cursor-pointer text-left"
                        >
                          {prompt}
                        </button>
                      ))}
                    </div>
                  )}

                  <div ref={scrollEndRef} />
                </div>

                {/* AI Input Bar */}
                <form
                  onSubmit={handleChatSubmit}
                  className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0"
                >
                  <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="Ask about services, pricing, or timelines..."
                    className="flex-1 min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 placeholder-slate-400 outline-none focus:border-[#0066cc] focus:bg-white transition-all"
                  />
                  <button
                    type="submit"
                    disabled={!inputValue.trim() || isThinking}
                    aria-label="Send chat message"
                    className="w-9 h-9 rounded-xl bg-[#0066cc] hover:bg-[#0052a3] disabled:opacity-50 text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                  >
                    <Send size={14} />
                  </button>
                </form>

                {/* Bottom nudge to Direct Inquiry */}
                <div className="px-3.5 py-2 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500 shrink-0">
                  <span>Need a custom proposal?</span>
                  <button
                    type="button"
                    onClick={() => setActiveTab("lead")}
                    className="font-bold text-[#0066cc] hover:underline cursor-pointer"
                  >
                    Send Project Query →
                  </button>
                </div>
              </>
            ) : (
              <div className="p-4 bg-white overflow-y-auto max-h-[420px]">
                {leadSent ? (
                  <div className="py-6 text-center space-y-3">
                    <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                      <Check size={24} />
                    </div>
                    <h4 className="text-sm font-black text-slate-900">
                      Inquiry Sent to Webnatix Team!
                    </h4>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Thank you, <strong>{leadForm.name}</strong>. Our Bengaluru engineering team received your query and will respond shortly.
                    </p>
                    <div className="flex flex-col gap-2 pt-2">
                      <a
                        href={SITE_CONFIG.meetingUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0066cc] hover:bg-[#0052a3] px-4 py-2 text-xs font-bold text-white transition-colors"
                      >
                        <Calendar size={13} />
                        <span>Schedule a Consultation Call</span>
                        <ExternalLink size={12} />
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          setLeadSent(false);
                          setLeadForm({
                            name: "",
                            email: "",
                            countryCode: "IN",
                            phone: "",
                            message: "",
                          });
                        }}
                        className="text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
                      >
                        Send another query
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleLeadSubmit} className="space-y-3">
                    <p className="text-[11px] text-slate-600">
                      Submit your project brief below — our Bengaluru engineering team receives it immediately and replies within 24 hours.
                    </p>

                    {leadError && (
                      <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-[11px] text-red-700">
                        {leadError}
                      </div>
                    )}

                    <input
                      type="text"
                      required
                      placeholder="Full Name *"
                      value={leadForm.name}
                      onChange={(e) => setLeadForm({ ...leadForm, name: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-800 outline-none focus:border-[#0066cc] focus:bg-white"
                    />

                    <input
                      type="email"
                      required
                      placeholder="Work Email *"
                      value={leadForm.email}
                      onChange={(e) => setLeadForm({ ...leadForm, email: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-800 outline-none focus:border-[#0066cc] focus:bg-white"
                    />

                    <PhoneInput
                      countryCode={leadForm.countryCode}
                      onCountryChange={(iso) => setLeadForm({ ...leadForm, countryCode: iso })}
                      phone={leadForm.phone}
                      onPhoneChange={(phone) => setLeadForm({ ...leadForm, phone })}
                      placeholder="Phone / WhatsApp *"
                      required
                      dropdownAlign="right"
                    />

                    <textarea
                      rows={3}
                      required
                      placeholder="What would you like to build? *"
                      value={leadForm.message}
                      onChange={(e) => setLeadForm({ ...leadForm, message: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-800 outline-none focus:border-[#0066cc] focus:bg-white resize-none"
                    />

                    <button
                      type="submit"
                      disabled={isSendingLead}
                      className="w-full py-2.5 rounded-xl bg-[#0066cc] hover:bg-[#0052a3] disabled:opacity-60 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-blue-500/20 transition-all cursor-pointer"
                    >
                      {isSendingLead ? (
                        <>
                          <Loader2 size={14} className="animate-spin" />
                          <span>Sending Inquiry...</span>
                        </>
                      ) : (
                        <>
                          <Send size={13} />
                          <span>Send Project Inquiry</span>
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating AI Agent Orb Launcher / Close Pill */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? "Close Webnatix AI Agent" : "Open Webnatix AI Agent"}
        className={
          isOpen
            ? "group flex items-center gap-2 rounded-full bg-[#141226] hover:bg-[#1e1a3a] text-white px-4 py-2.5 shadow-xl shadow-indigo-950/30 border border-purple-400/30 transition-all hover:scale-[1.03] active:scale-[0.98] cursor-pointer"
            : "relative inline-flex items-center justify-center rounded-full focus:outline-none cursor-pointer"
        }
      >
        {isOpen ? (
          <>
            <X size={16} />
            <span className="text-xs font-extrabold tracking-tight pr-0.5">
              Close Chat
            </span>
          </>
        ) : (
          <>
            <AiOrbLoader label="AI Agent" sizePx={86} compactText />
            <span
              className="absolute top-1 right-1 w-3 h-3 rounded-full bg-emerald-400 ring-2 ring-white shadow-sm"
              aria-hidden="true"
            />
          </>
        )}
      </button>
    </div>
  );
}
