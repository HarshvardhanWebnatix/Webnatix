import { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, Lock, Mail, ArrowRight } from "lucide-react";
import { SITE_CONFIG } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Webnatix Technologies collects, processes, protects, and safeguards client and visitor information under strict confidentiality and global privacy standards.",
};

const SECTIONS = [
  {
    title: "1. Information We Collect",
    body: [
      "When you submit an inquiry, book a technical consultation, or apply for a role at Webnatix Technologies, we collect the contact details you voluntarily provide—such as your full name, work email address, phone or WhatsApp number, company details, and project scope notes.",
      "We also collect minimal technical telemetry (such as browser type, device viewport, referral URL, and anonymized page views) strictly to measure site reliability and performance.",
    ],
  },
  {
    title: "2. Mutual NDA & Intellectual Property Confidentiality",
    body: [
      "All project specifications, Product Requirements Documents (PRDs), source code repositories, architecture diagrams, and commercial proposals shared with Webnatix Technologies are treated as strictly confidential.",
      "Upon request—and prior to deep technical discovery—we execute a Mutual Non-Disclosure Agreement (NDA) ensuring 100% confidentiality and full client Intellectual Property ownership from day one.",
    ],
  },
  {
    title: "3. How We Use Your Information",
    body: [
      "We use submitted information exclusively to evaluate your technical requirements, prepare scoping proposals and cost estimates, schedule consultation calls, communicate project updates, or process recruitment applications.",
      "Webnatix Technologies never sells, rents, or trades your personal or corporate data to third-party data brokers or marketing lists.",
    ],
  },
  {
    title: "4. Security Controls & Data Protection",
    body: [
      "We enforce encrypted transport (HTTPS/TLS), role-based access control across internal engineering tooling, and strict information security practices across our Bengaluru headquarters and global delivery workflows.",
    ],
  },
  {
    title: "5. Analytics & Cookies",
    body: [
      "Our website may use essential session storage and privacy-focused analytics (such as Google Analytics 4 when enabled) to understand visitor traffic patterns and improve page load speed. You may disable non-essential cookies via your browser settings at any time.",
    ],
  },
  {
    title: "6. Your Rights & Contacting Us",
    body: [
      `You may request access to, correction of, or deletion of any personal information we hold about you under GDPR, CCPA, or India's DPDP Act by contacting us at ${SITE_CONFIG.email}.`,
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-[#FAFAF9] min-h-screen text-slate-800">
      <section className="relative pt-10 pb-12 sm:pt-20 sm:pb-16 lg:pt-36 lg:pb-20 border-b border-slate-200/80 bg-white">
        <div className="relative mx-auto max-w-4xl px-4 sm:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-1.5 text-xs font-bold text-[#0066cc] uppercase tracking-wider mb-5">
            <Lock size={13} />
            <span>Legal &amp; Compliance</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight mb-4">
            Privacy Policy
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Effective Date: December 2026 · Applies to{" "}
            <span className="font-semibold text-slate-900">{SITE_CONFIG.name}</span> ({SITE_CONFIG.url})
          </p>
        </div>
      </section>

      <section className="py-16 max-w-4xl mx-auto px-4 sm:px-8 space-y-8">
        <div className="rounded-3xl border border-slate-200 bg-white p-7 sm:p-10 shadow-sm space-y-8">
          {SECTIONS.map((sec, idx) => (
            <div key={idx} className="space-y-2.5">
              <h2 className="text-lg sm:text-xl font-bold text-slate-900">{sec.title}</h2>
              {sec.body.map((p, pIdx) => (
                <p key={pIdx} className="text-sm text-slate-600 leading-relaxed">
                  {p}
                </p>
              ))}
            </div>
          ))}

          <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-xs font-semibold text-slate-600">
              <ShieldCheck size={16} className="text-[#0066cc]" />
              <span>Data Protection Inquiries: {SITE_CONFIG.email}</span>
            </div>
            <div className="flex items-center gap-3">
              <Link
                href="/terms"
                className="text-xs font-bold text-slate-600 hover:text-[#0066cc] transition-colors"
              >
                Terms of Service
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#0066cc] hover:bg-[#0052a3] text-white text-xs font-bold transition-all"
              >
                <Mail size={13} />
                <span>Contact Legal Desk</span>
                <ArrowRight size={13} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
