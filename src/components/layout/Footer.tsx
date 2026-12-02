import Link from "next/link";
import { SITE_CONFIG } from "@/lib/constants";
import { Mail, Phone, Globe, ShieldCheck } from "lucide-react";

// Clean brand SVG icons
const InstagramIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
    <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2Zm0 1.8A3.95 3.95 0 0 0 3.8 7.75v8.5a3.95 3.95 0 0 0 3.95 3.95h8.5a3.95 3.95 0 0 0 3.95-3.95v-8.5a3.95 3.95 0 0 0-3.95-3.95h-8.5Zm9.65 1.55a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4ZM12 6.85a5.15 5.15 0 1 1 0 10.3 5.15 5.15 0 0 1 0-10.3Zm0 1.8a3.35 3.35 0 1 0 0 6.7 3.35 3.35 0 0 0 0-6.7Z" />
  </svg>
);

const LinkedinIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
  </svg>
);

const footerSections = [
  {
    title: "Core Services",
    links: [
      { label: "AI & Machine Learning", href: "/services/ai-machine-learning" },
      { label: "Custom Software Development", href: "/services/full-stack-development" },
      { label: "Mobile App Development", href: "/services/mobile-app-development" },
      { label: "Web & Headless CMS", href: "/services/website-development" },
      { label: "E-Commerce Solutions", href: "/services/ecommerce-development" },
      { label: "Cloud & DevOps", href: "/services/cloud-solutions" },
    ],
  },
  {
    title: "Enterprise Solutions",
    links: [
      { label: "CRM (Salesforce, Zoho, HubSpot)", href: "/services/crm-solutions" },
      { label: "API Dev & Integration", href: "/services/api-development" },
      { label: "Data Engineering & Snowflake", href: "/services/data-strategy" },
      { label: "Cybersecurity & Compliance", href: "/services/custom-software-integration" },
    ],
  },
  {
    title: "Company & HQ",
    links: [
      { label: "About Webnatix", href: "/about" },
      { label: "Our Agile Process", href: "/process" },
      { label: "Featured Work", href: "/work" },
      { label: "Careers (India / Remote)", href: "/careers" },
      { label: "India HQ (Bengaluru)", href: "/contact" },
    ],
  },
  {
    title: "Connect & Inquire",
    links: [
      { label: "info@webnatix.com", href: "mailto:info@webnatix.com" },
      { label: "+91 9252052623", href: "tel:+919252052623" },
      { label: "WhatsApp Support", href: "https://wa.me/919252052623" },
      { label: "Schedule Consultation", href: SITE_CONFIG.meetingUrl },
    ],
  },
];

export function Footer() {
  return (
    <footer className="bg-[#071322] text-slate-300 border-t border-[#0e223d]">
      <div className="mx-auto max-w-[1780px] px-4 sm:px-8 lg:px-12 xl:px-16 py-16">

        {/* Top footer row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-10 pb-12 border-b border-[#0e223d]">

          {/* Brand info (2 cols) */}
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-3 mb-4">
              <img
                src="/assets/navbar/webnatix-logo.png"
                alt="Webnatix Technologies"
                className="h-10 w-auto object-contain"
              />
              <div className="flex flex-col">
                <span className="text-lg font-bold text-white tracking-tight">
                  Webnatix <span className="text-[#38bdf8]">Technologies</span>
                </span>
                <span className="text-[10px] text-blue-300 uppercase tracking-widest font-semibold">
                  Global Software Engineering Studio
                </span>
              </div>
            </Link>

            <p className="text-xs text-slate-400 leading-relaxed mb-6 max-w-sm">
              Global software engineering studio designing and building high-performance websites, SaaS platforms, portals, dashboards, mobile apps, and AI platforms for ambitious businesses.
            </p>

            <div className="flex items-center gap-3">
              {[
                { icon: LinkedinIcon, href: SITE_CONFIG.social.linkedin, label: "Webnatix on LinkedIn" },
                { icon: InstagramIcon, href: SITE_CONFIG.social.instagram, label: "Webnatix on Instagram" },
              ].map(({ icon: Icon, href, label }, i) => (
                <a
                  key={i}
                  href={href}
                  aria-label={label}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0f2238] text-slate-400 hover:bg-[#0066cc] hover:text-white transition-colors"
                >
                  <Icon />
                </a>
              ))}
            </div>
          </div>

          {/* Links columns (4 cols) */}
          {footerSections.map((sec, i) => (
            <div key={i} className="lg:col-span-1">
              <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
                {sec.title}
              </h4>
              <ul className="space-y-2 text-xs">
                {sec.links.map((link, lIdx) => (
                  <li key={lIdx}>
                    {link.href.startsWith("http") ? (
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-slate-400 hover:text-[#38bdf8] transition-colors"
                      >
                        {link.label}
                      </a>
                    ) : (
                      <Link
                        href={link.href}
                        className="text-slate-400 hover:text-[#38bdf8] transition-colors"
                      >
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}

        </div>

        {/* Bottom copyright row */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-400 gap-4">
          <p>© 2026 Webnatix Technologies. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span className="text-blue-300 flex items-center gap-1">
              <ShieldCheck size={12} /> Custom-built &amp; yours to own 100% IP.
            </span>
            <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
            <span className="flex items-center gap-1 text-[#38bdf8]">
              <Globe size={11} /> Global Engineering SLA Active
            </span>
          </div>
        </div>

      </div>
    </footer>
  );
}
