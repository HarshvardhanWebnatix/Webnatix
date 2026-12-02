"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  company: string;
  content: string;
  avatar: string;
  stars: number;
}

export const TESTIMONIALS_DATA: TestimonialItem[] = [
  {
    id: "uk-saas",
    name: "Daniel Whitaker",
    role: "Head of Product Engineering",
    company: "B2B SaaS Platform · United Kingdom",
    content:
      "Webnatix modernized our multi-tenant SaaS portal with Next.js and clean API architecture. Page load times dropped sharply, onboarding became smoother, and every sprint hit its milestone.",
    avatar:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=160&auto=format&fit=crop&q=80",
    stars: 5,
  },
  {
    id: "au-crm",
    name: "Hannah Mercer",
    role: "Operations Director",
    company: "Digital Wellness Group · Australia",
    content:
      "By automating our CRM workflows and customer intake pipelines, Webnatix helped our team cut manual follow-ups in half while giving our customers a fast, reliable platform experience.",
    avatar:
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=160&auto=format&fit=crop&q=80",
    stars: 5,
  },
  {
    id: "de-portal",
    name: "Lukas Weber",
    role: "VP of Digital Systems",
    company: "Industrial Logistics Group · Germany",
    content:
      "We needed one unified internal portal to replace fragmented workflows across regional branches. Webnatix architected a secure, role-based system with clean documentation and full code handover.",
    avatar:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=160&auto=format&fit=crop&q=80",
    stars: 5,
  },
  {
    id: "uae-commerce",
    name: "Tariq Al-Mansoor",
    role: "Founder & Managing Partner",
    company: "Omnichannel Commerce · UAE",
    content:
      "From iOS and Android mobile apps to payment and inventory APIs, Webnatix worked like an extension of our internal team. Communication was responsive and grounded in solid engineering.",
    avatar:
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=160&auto=format&fit=crop&q=80",
    stars: 5,
  },
  {
    id: "in-fintech",
    name: "Rohan Kulkarni",
    role: "Co-Founder & CTO",
    company: "Financial Analytics Platform · India",
    content:
      "Webnatix partnered with us from early system design through production launch. Their engineers delivered clean, scalable TypeScript and Python services with 100% IP ownership from day one.",
    avatar:
      "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=160&auto=format&fit=crop&q=80",
    stars: 5,
  },
  {
    id: "ca-cloud",
    name: "Claire Tremblay",
    role: "Director of Technology",
    company: "Enterprise Services · Canada",
    content:
      "Their cloud and API specialists connected our legacy ERP with a modern customer dashboard without disrupting operations. Reliable execution, transparent sprints, and strong ongoing support.",
    avatar:
      "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=160&auto=format&fit=crop&q=80",
    stars: 5,
  },
];

export function Testimonials() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const total = TESTIMONIALS_DATA.length;

  const handleNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const handlePrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  // Smooth Auto-Sliding every 4.5 seconds (pauses smoothly on mouse hover or touch)
  useEffect(() => {
    if (isPaused) return;

    const timer = setInterval(() => {
      handleNext();
    }, 4500);

    return () => clearInterval(timer);
  }, [isPaused, handleNext]);

  // Calculate normalized relative position offset for each card (-half .. +half)
  const getDiff = (idx: number) => {
    let diff = idx - activeIndex;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  return (
    <section className="relative py-24 sm:py-28 overflow-hidden bg-gradient-to-b from-[#f0f6ff] via-[#f8fafc] to-[#eef4ff] border-t border-blue-100/70">
      {/* Background Soft Radiant Aura */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
        <div className="w-[750px] h-[520px] rounded-full bg-blue-100/30 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-[1780px] px-4 sm:px-8 lg:px-12 xl:px-16 text-center">
        {/* Top Tag matching the brand palette */}
        <div className="inline-block mb-3">
          <span className="text-[11px] sm:text-xs font-bold text-[#0066cc] tracking-[0.25em] uppercase">
            TESTIMONIALS
          </span>
        </div>

        {/* Section Headline */}
        <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-black text-slate-900 tracking-tight leading-tight mb-4">
          What Our <span className="text-[#0066cc]">Clients</span> Say
        </h2>

        {/* Subtitle */}
        <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed mb-12 sm:mb-16">
          Direct feedback from global founders, CTOs, and enterprise leaders praising our rapid deployment
          strategies, enterprise quality, and unwavering stability.
        </p>

        {/* ── Testimonials Sliding Carousel Container ── */}
        <div
          className="relative mx-auto w-full max-w-[1280px] h-[340px] sm:h-[320px] flex items-center justify-center overflow-hidden select-none"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onTouchStart={() => setIsPaused(true)}
          onTouchEnd={() => setIsPaused(false)}
        >
          {TESTIMONIALS_DATA.map((item, idx) => {
            const diff = getDiff(idx);
            const isCenter = diff === 0;
            const isVisible = Math.abs(diff) <= 1;

            return (
              <motion.div
                key={item.id}
                animate={{
                  x: `${diff * 108}%`,
                  scale: isCenter ? 1 : 0.92,
                  opacity: isCenter ? 1 : Math.abs(diff) === 1 ? 0.45 : 0,
                  zIndex: isCenter ? 20 : Math.abs(diff) === 1 ? 10 : 0,
                }}
                transition={{
                  duration: 0.65,
                  ease: [0.16, 1, 0.3, 1], // silky-smooth exponential deceleration
                }}
                onClick={() => {
                  if (diff === -1) handlePrev();
                  if (diff === 1) handleNext();
                }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.25}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -40) handleNext();
                  else if (info.offset.x > 40) handlePrev();
                }}
                className={`absolute w-[90vw] max-w-[420px] sm:max-w-[440px] h-[280px] sm:h-[290px] rounded-3xl bg-white p-7 sm:p-8 flex flex-col justify-between transition-shadow duration-300 ${
                  isCenter
                    ? "shadow-[0_20px_60px_rgba(0,102,204,0.10)] border border-blue-100/90 cursor-grab active:cursor-grabbing"
                    : isVisible
                    ? "border border-slate-200/70 shadow-md cursor-pointer hover:opacity-70"
                    : "pointer-events-none"
                }`}
              >
                {/* Top: Stylized Quotation Mark SVG */}
                <div>
                  <div
                    className={`transition-colors duration-300 mb-3 flex items-center ${
                      isCenter ? "text-[#0066cc]" : "text-blue-300/40"
                    }`}
                  >
                    <svg className="w-8 h-8 fill-current" viewBox="0 0 24 24">
                      <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
                    </svg>
                  </div>

                  {/* Testimonial Quote Text */}
                  <blockquote className="text-left text-slate-700 text-sm sm:text-[14.5px] leading-relaxed font-normal">
                    &ldquo;{item.content}&rdquo;
                  </blockquote>
                </div>

                {/* Bottom Row: Client Avatar, Name/Role, and 5 Star Rating */}
                <div className="flex items-center justify-between pt-4 border-t border-slate-100/90">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={item.avatar}
                      alt={item.name}
                      className="w-10 h-10 rounded-full object-cover border border-slate-200/80 shadow-xs flex-shrink-0"
                    />
                    <div className="min-w-0 text-left">
                      <div className="font-bold text-slate-900 text-sm leading-tight truncate">
                        {item.name}
                      </div>
                      <div className="text-[12px] text-slate-500 font-medium truncate">
                        {item.role}, {item.company}
                      </div>
                    </div>
                  </div>

                  {/* 5 Bright Golden Stars */}
                  <div className="flex items-center gap-0.5 text-amber-400 flex-shrink-0 ml-2">
                    {[...Array(item.stars)].map((_, starIdx) => (
                      <svg
                        key={starIdx}
                        className="w-3.5 h-3.5 fill-current"
                        viewBox="0 0 20 20"
                      >
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* ── Navigation Controls: < [Dots/Pills] > ── */}
        <div className="mt-10 sm:mt-12 flex items-center justify-center gap-3 sm:gap-4">
          {/* Previous Arrow Button */}
          <button
            onClick={handlePrev}
            className="w-10 h-10 rounded-full border border-blue-200/80 bg-white/95 text-slate-600 hover:text-[#0066cc] hover:border-blue-400 hover:shadow-md flex items-center justify-center transition-all cursor-pointer shadow-sm active:scale-95"
            aria-label="Previous Testimonial"
          >
            <ChevronLeft size={18} />
          </button>

          {/* Pagination Indicators (Active is Elongated Pill, Inactive are Dots) */}
          <div className="flex items-center gap-2 px-1">
            {TESTIMONIALS_DATA.map((_, i) => {
              const isActive = i === activeIndex;
              return (
                <button
                  key={i}
                  onClick={() => setActiveIndex(i)}
                  className={`transition-all duration-300 cursor-pointer ${
                    isActive
                      ? "w-7 h-2.5 bg-[#0066cc] rounded-full shadow-xs"
                      : "w-2.5 h-2.5 bg-blue-200/70 hover:bg-blue-300 rounded-full"
                  }`}
                  aria-label={`Go to slide ${i + 1}`}
                />
              );
            })}
          </div>

          {/* Next Arrow Button */}
          <button
            onClick={handleNext}
            className="w-10 h-10 rounded-full border border-blue-200/80 bg-white/95 text-slate-600 hover:text-[#0066cc] hover:border-blue-400 hover:shadow-md flex items-center justify-center transition-all cursor-pointer shadow-sm active:scale-95"
            aria-label="Next Testimonial"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </section>
  );
}
