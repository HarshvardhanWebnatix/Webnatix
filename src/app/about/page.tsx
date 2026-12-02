"use client";

import Link from "next/link";
import { Users, ArrowRight } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="bg-[#FAFAF9] text-slate-800">
      {/* ─────────────────────────────────────────────────────────────
          HERO SECTION: 8+ Years & Scale Overview
      ───────────────────────────────────────────────────────────── */}
      <section className="relative pt-10 pb-14 sm:pt-20 sm:pb-20 lg:pt-36 lg:pb-28 overflow-hidden border-b border-slate-200/80 bg-white">
        {/* Subtle Tech Grid Background */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              "linear-gradient(#0066cc 1px, transparent 1px), linear-gradient(to right, #0066cc 1px, transparent 1px)",
            backgroundSize: "44px 44px",
          }}
        />

        <div className="relative mx-auto max-w-[1780px] px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6 text-left">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-200 rounded-full px-3 sm:px-4 py-1.5 shadow-sm max-w-full">
                <span className="w-2 h-2 rounded-full bg-[#0066cc] animate-pulse shrink-0" />
                <span className="text-[10px] sm:text-[11px] font-bold tracking-wider sm:tracking-widest text-[#0066cc] uppercase leading-tight">
                  ESTABLISHED 2018 · 8+ YEARS OF GLOBAL EXCELLENCE
                </span>
              </div>

              {/* Title */}
              <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-black tracking-tight leading-[1.12] text-slate-900">
                Engineering Digital Excellence <br />
                <span className="text-[#0066cc]">at Worldwide Scale</span>
              </h1>

              {/* Description */}
              <p className="text-slate-600 text-base sm:text-lg leading-relaxed max-w-2xl">
                Webnatix Technologies is an international IT consulting and software engineering firm. With a team of{" "}
                <strong className="text-slate-900">60+ in-house certified engineers</strong> and{" "}
                <strong className="text-slate-900">1200+ delivered projects</strong>, we partner with visionary startups and global leaders to build scalable cloud platforms, mobile applications, and enterprise AI ecosystems.
              </p>

              {/* Stats Highlights Pill Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                {[
                  { value: "8+", label: "Years in Business" },
                  { value: "60+", label: "Full-Time Staff" },
                  { value: "1200+", label: "Delivered Deployments" },
                  { value: "100%", label: "IP Ownership" },
                ].map((stat, idx) => (
                  <div key={idx} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 text-left">
                    <div className="text-2xl font-black text-[#0066cc]">{stat.value}</div>
                    <div className="text-xs text-slate-500 font-semibold mt-0.5">{stat.label}</div>
                  </div>
                ))}
              </div>

              {/* CTAs */}
              <div className="flex flex-wrap items-center gap-4 pt-3">
                <Link
                  href="/process"
                  className="px-7 py-3 rounded-full bg-[#0066cc] hover:bg-[#0052a3] text-white font-bold text-xs sm:text-sm shadow-md shadow-blue-500/20 hover:-translate-y-0.5 transition-all flex items-center gap-2 cursor-pointer"
                >
                  <span>Explore Our Process</span>
                  <ArrowRight size={15} />
                </Link>

                <Link
                  href="/careers"
                  className="px-7 py-3 rounded-full border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-bold text-xs sm:text-sm hover:-translate-y-0.5 transition-all flex items-center gap-2 cursor-pointer"
                >
                  <span>Join Our Team</span>
                  <Users size={15} className="text-[#0066cc]" />
                </Link>
              </div>
            </div>

            {/* Right Visual: 3D Layered Architecture Card */}
            <div className="lg:col-span-5">
              <div className="relative rounded-2xl overflow-hidden border border-slate-200/80 bg-white shadow-2xl group">
                <div className="relative aspect-[4/3] w-full overflow-hidden">
                  <img
                    src="/images/webnatix-hero-light-3d.jpg"
                    alt="Webnatix Technologies Engineering Collective"
                    title="Webnatix Technologies Scale"
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                </div>

                {/* Overlay Badge */}
                <div className="p-5 bg-gradient-to-r from-slate-900 to-[#0a192f] text-white flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-cyan-300">WebNatix India Headquarters</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">Bengaluru, Karnataka, India · Serving Clients Globally</div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-extrabold uppercase border border-cyan-500/30">
                    100% IP Ownership
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
