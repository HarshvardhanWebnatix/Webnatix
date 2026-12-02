import { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, FileText, Mail, ArrowRight } from "lucide-react";
import { SITE_CONFIG } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms governing website usage, project engagements, 100% intellectual property transfer, and NDA commitments at Webnatix Technologies.",
};

const TERMS_SECTIONS = [
  {
    title: "1. Acceptance of Terms",
    body: [
      `By accessing or using ${SITE_CONFIG.url} and services provided by ${SITE_CONFIG.name}, you agree to be bound by these Terms of Service and applicable laws.`,
    ],
  },
  {
    title: "2. Scope of Services & Engagement Agreements",
    body: [
      "All software engineering, AI integration, cloud migration, and consulting engagements are governed by a separate executed Master Services Agreement (MSA), Statement of Work (SOW), and Mutual Non-Disclosure Agreement (NDA) specifying deliverables, milestones, timelines, and pricing.",
      "Information published on this website—including indicative timelines and technical architectures—is provided for informational scoping purposes and does not constitute a binding offer until formalized in an SOW.",
    ],
  },
  {
    title: "3. 100% Client Intellectual Property Ownership",
    body: [
      "Subject to full settlement of agreed milestone invoices, clients receive 100% ownership of all bespoke source code, repositories, design assets, and cloud infrastructure scripts created specifically under their SOW, with zero proprietary vendor lock-in.",
    ],
  },
  {
    title: "4. Website Intellectual Property",
    body: [
      `All trademarks, brand marks, visual designs, custom copy, and interactive interfaces on ${SITE_CONFIG.url} remain the property of ${SITE_CONFIG.name} and may not be reproduced or redistributed without prior written consent.`,
    ],
  },
  {
    title: "5. Limitation of Liability",
    body: [
      `${SITE_CONFIG.name} provides this website on an "as-is" and "as-available" basis. To the maximum extent permitted by law, we shall not be liable for indirect or consequential damages arising from temporary site unavailability or third-party external links.`,
    ],
  },
  {
    title: "6. Governing Law & Contact",
    body: [
      `These Terms are governed by applicable commercial law in Bengaluru, Karnataka, India (or as otherwise agreed in your executed MSA). For contract or legal inquiries, contact ${SITE_CONFIG.email}.`,
    ],
  },
];

export default function TermsOfServicePage() {
  return (
    <div className="bg-[#FAFAF9] min-h-screen text-slate-800">
      <section className="relative pt-10 pb-12 sm:pt-20 sm:pb-16 lg:pt-36 lg:pb-20 border-b border-slate-200/80 bg-white">
        <div className="relative mx-auto max-w-4xl px-4 sm:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-1.5 text-xs font-bold text-[#0066cc] uppercase tracking-wider mb-5">
            <FileText size={13} />
            <span>Legal &amp; Governance</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight mb-4">
            Terms of Service
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Effective Date: December 2026 · {SITE_CONFIG.name}
          </p>
        </div>
      </section>

      <section className="py-16 max-w-4xl mx-auto px-4 sm:px-8 space-y-8">
        <div className="rounded-3xl border border-slate-200 bg-white p-7 sm:p-10 shadow-sm space-y-8">
          {TERMS_SECTIONS.map((sec, idx) => (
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
              <span>100% IP Transfer &amp; Mutual NDA Standards</span>
            </div>
            <div className="flex items-center gap-3">
              <Link
                href="/privacy"
                className="text-xs font-bold text-slate-600 hover:text-[#0066cc] transition-colors"
              >
                Privacy Policy
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#0066cc] hover:bg-[#0052a3] text-white text-xs font-bold transition-all"
              >
                <Mail size={13} />
                <span>Discuss an Agreement</span>
                <ArrowRight size={13} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
