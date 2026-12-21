import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Clock,
  MapPin,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { TiltedCard } from "../components/TiltedCard";

const DEPARTMENTS_MATRIX = [
  {
    num: "01",
    name: "Electricity",
    sla: "24 Hours SLA",
    badge: "Urgent Grid",
    desc: "Transformer sparks, power outages, exposed cables, and voltage fluctuations routed straight to the Electricity Admin.",
  },
  {
    num: "02",
    name: "Water",
    sla: "48 Hours SLA",
    badge: "Supply & Leaks",
    desc: "Pipeline bursts, low water pressure, contamination, and valve leaks routed directly to the Water Supply Admin.",
  },
  {
    num: "03",
    name: "Road",
    sla: "7 Days SLA",
    badge: "Infrastructure",
    desc: "Potholes, broken pavements, waterlogging, and damaged speed breakers routed to the Road Engineering Admin.",
  },
  {
    num: "04",
    name: "Garbage/Sanitation",
    sla: "24 Hours SLA",
    badge: "Cleanliness",
    desc: "Overflowing bins, missed waste collection, and clogged drains routed directly to the Sanitation Admin.",
  },
  {
    num: "05",
    name: "Streetlight",
    sla: "72 Hours SLA",
    badge: "Public Safety",
    desc: "Non-functional street lamps, flickering poles, and dark junctions routed to the Streetlight Maintenance Admin.",
  },
];

const TESTIMONIALS = [
  {
    quote:
      "Pinning the exact transformer pole on the map took ten seconds, and the Electricity team resolved it with an after-photo before the 24-hour SLA expired.",
    author: "Aarav Menon",
    role: "Resident · Indiranagar",
  },
  {
    quote:
      "Having each department isolated to its own queue with live countdown timers eliminated misrouted tickets across our entire ward.",
    author: "Divya Kulkarni",
    role: "Department Coordinator · Bengaluru",
  },
  {
    quote:
      "The Super Admin work audit and direct citizen escalation box give complete transparency on how every complaint is handled.",
    author: "Rohan Verma",
    role: "Civic Operations Lead",
  },
];

export function LandingPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [selectedDept, setSelectedDept] = useState(0);
  const [quoteIdx, setQuoteIdx] = useState(0);

  const reportTarget = user ? (user.role === "citizen" ? "/report" : "/admin") : "/login";
  const activeDept = DEPARTMENTS_MATRIX[selectedDept];
  const activeQuote = TESTIMONIALS[quoteIdx];

  return (
    <div id="top" className="pb-24">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-teal-50/80 via-[#F9FBFB] to-orange-50/60 dark:from-[#0C1D20] dark:via-[#091315] dark:to-[#181512] border-b border-[#D9E4E4] dark:border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-14 sm:pt-12 sm:pb-20 space-y-10">
          {/* Top Metadata Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#D9E4E4] dark:border-white/10 font-mono text-[11px] tracking-widest uppercase text-[#516B6E] dark:text-slate-400">
            <span className="font-semibold text-[#0F766E] dark:text-[#2ACBB6]">
              ✦ CIVICPULSE · {t("landing.badge")}
            </span>
            <div className="flex items-center gap-2.5">
              <span className="bg-[#E6FAF5] dark:bg-[#14B8A6]/15 text-[#0E5E58] dark:text-[#2ACBB6] px-2.5 py-1 rounded-full font-bold">
                5 DEPARTMENTS
              </span>
              <span>LIVE SLA · EN / हि / ಕ</span>
            </div>
          </div>

          {/* Oversized Display Wordmark + Mixed Serif Subtitle */}
          <div className="space-y-5 max-w-4xl">
            <h1 className="font-extrabold tracking-tight leading-[0.95] text-[clamp(3.1rem,8.5vw,6.8rem)] text-[#132A2C] dark:text-white">
              CivicPulse
            </h1>
            <p className="text-lg sm:text-2xl text-[#516B6E] dark:text-slate-300 leading-relaxed max-w-3xl">
              <span className="font-serif italic text-[#0F766E] dark:text-[#2ACBB6] font-medium">
                {t("tagline")}
              </span>
            </p>

            {/* CTA Row */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to={reportTarget}
                className="btn-tactile inline-flex items-center gap-2 bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#14B8A6] dark:text-slate-950 text-white font-bold px-6 py-3.5 rounded-full text-sm shadow-lg shadow-teal-700/20"
              >
                {t("landing.reportBtn")}
                <ArrowRight className="w-4 h-4" />
              </Link>
              {!user && (
                <>
                  <Link
                    to="/login"
                    className="btn-tactile inline-flex items-center gap-2 bg-white/90 dark:bg-[#111E22] border border-[#0F766E]/30 dark:border-[#2ACBB6]/30 hover:border-[#F97316] text-[#0F766E] dark:text-[#2ACBB6] font-bold px-5 py-3.5 rounded-full text-sm"
                  >
                    <MapPin className="w-4 h-4 text-[#F97316]" />
                    {t("landing.citizenLoginBtn")}
                  </Link>
                  <Link
                    to="/admin-login"
                    className="text-xs font-semibold text-[#516B6E] dark:text-slate-400 underline underline-offset-4 hover:text-[#F97316] px-2"
                  >
                    {t("landing.deptLoginLink")}
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* 4 KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pt-8 border-t border-[#D9E4E4] dark:border-white/10">
            <div className="border-t-2 border-[#0F766E] dark:border-[#2ACBB6] pt-3">
              <strong className="block text-3xl font-extrabold text-[#0F766E] dark:text-[#2ACBB6]">5</strong>
              <span className="text-xs font-semibold text-[#516B6E] dark:text-slate-400">
                Routed Departments
              </span>
            </div>
            <div className="border-t-2 border-[#132A2C] dark:border-slate-500 pt-3">
              <strong className="block text-3xl font-extrabold text-[#132A2C] dark:text-white">24h–7d</strong>
              <span className="text-xs font-semibold text-[#516B6E] dark:text-slate-400">
                Configurable SLA Windows
              </span>
            </div>
            <div className="border-t-2 border-[#F97316] pt-3">
              <strong className="block text-3xl font-extrabold text-[#F97316]">3</strong>
              <span className="text-xs font-semibold text-[#516B6E] dark:text-slate-400">
                Languages (EN · HI · KN)
              </span>
            </div>
            <div className="border-t-2 border-[#132A2C] dark:border-slate-500 pt-3">
              <strong className="block text-3xl font-extrabold text-[#132A2C] dark:text-white">100%</strong>
              <span className="text-xs font-semibold text-[#516B6E] dark:text-slate-400">
                Backend Branch Isolation
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* KINETIC MARQUEE BAND */}
      <div className="overflow-hidden border-b border-[#D9E4E4] dark:border-white/10 bg-white dark:bg-[#0D1A1D] py-4">
        <div className="animate-marquee items-center gap-8 font-mono text-xs font-bold tracking-[0.2em] uppercase text-[#516B6E] dark:text-slate-400">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-center gap-8 shrink-0">
              <span className="text-[#0F766E] dark:text-[#2ACBB6]">LOCAL ACTION</span>
              <span>·</span>
              <span>CENTER-PIN OSM MAP</span>
              <span>·</span>
              <span className="text-[#F97316]">AUTOMATED SLA ROUTING</span>
              <span>·</span>
              <span>PERSISTENT PHOTO EVIDENCE</span>
              <span>·</span>
            </div>
          ))}
        </div>
      </div>

      {/* WHO WE ARE — FULL-BLEED DARK PARTICLE SHOWCASE */}
      <section className="relative overflow-hidden bg-[#091315] text-white py-16 sm:py-24 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 font-mono text-[11px] font-semibold tracking-widest uppercase text-slate-300">
              <span className="w-2 h-2 rounded-full bg-[#2ACBB6]" />
              <span className="w-2 h-2 rounded-full bg-[#F97316]" />
              <span>CIVICPULSE · CIVIC NETWORK</span>
            </div>

            <p className="font-mono text-xs font-bold tracking-[0.22em] uppercase text-[#2ACBB6]">
              WHO WE ARE
            </p>

            <h2 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.03]">
              <span className="block text-white">Citizens first.</span>
              <span className="block text-[#F97316]">Verified action.</span>
            </h2>

            <div className="h-[2px] w-full max-w-md bg-gradient-to-r from-[#F97316] via-[#2ACBB6] to-transparent" />

            <p className="text-sm sm:text-base text-slate-300 max-w-md leading-relaxed">
              Neighbors, civic teams, and department admins united on one transparent record—so every pinned issue gets resolved where it matters most.
            </p>
          </div>

          <div className="lg:col-span-6 flex justify-center">
            <TiltedCard maxTilt={7} className="w-full max-w-[460px] bg-transparent">
              <img
                src="/civic-hero.jpg"
                alt="CivicPulse community unity and civic sense illustration"
                className="w-full aspect-square object-contain mix-blend-lighten select-none"
                style={{
                  maskImage: "radial-gradient(circle at center, black 62%, transparent 96%)",
                  WebkitMaskImage: "radial-gradient(circle at center, black 62%, transparent 96%)",
                }}
              />
            </TiltedCard>
          </div>
        </div>
      </section>

      {/* SECTION 01: CORE CAPABILITIES */}
      <section id="pillars" className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-bold tracking-widest uppercase text-[#0F766E] dark:text-[#2ACBB6]">
              01 · CORE CAPABILITIES
            </p>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#132A2C] dark:text-white mt-1">
              Built for real-world civic coordination.
            </h2>
          </div>
          <p className="text-sm text-[#516B6E] dark:text-slate-400 max-w-md">
            Tilt or move your device over any pillar to inspect live GPS pinning, strict branch routing, and SLA guarantees.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-6">
          <TiltedCard className="bg-white dark:bg-[#111E22] rounded-2xl border border-[#D9E4E4] dark:border-white/10 p-6 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-11 h-11 rounded-xl bg-[#E6FAF5] dark:bg-[#14B8A6]/15 flex items-center justify-center">
                <MapPin className="w-5 h-5 text-[#0F766E] dark:text-[#2ACBB6]" />
              </div>
              <span className="font-mono text-[11px] font-bold bg-[#E6FAF5] dark:bg-[#14B8A6]/15 text-[#0E5E58] dark:text-[#2ACBB6] px-2.5 py-1 rounded-full">
                Live GPS &amp; OSM
              </span>
            </div>
            <h3 className="text-lg font-extrabold text-[#132A2C] dark:text-white">
              Center-Pin Map &amp; Saved Addresses
            </h3>
            <p className="text-sm text-[#516B6E] dark:text-slate-400">
              Drag the map beneath a fixed center pin, reverse-geocode via OpenStreetMap, or pick Home/Work from Saved Addresses.
            </p>
          </TiltedCard>

          <TiltedCard className="bg-white dark:bg-[#111E22] rounded-2xl border border-[#D9E4E4] dark:border-white/10 p-6 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-11 h-11 rounded-xl bg-orange-50 dark:bg-orange-500/15 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-[#F97316]" />
              </div>
              <span className="font-mono text-[11px] font-bold bg-orange-50 dark:bg-orange-500/15 text-[#EA580C] dark:text-[#FB923C] px-2.5 py-1 rounded-full">
                Strict Isolation
              </span>
            </div>
            <h3 className="text-lg font-extrabold text-[#132A2C] dark:text-white">
              Automated Department Routing
            </h3>
            <p className="text-sm text-[#516B6E] dark:text-slate-400">
              Every category routes on the backend to its exact department admin with ticket-ID search scoped strictly to their branch.
            </p>
          </TiltedCard>

          <TiltedCard className="bg-white dark:bg-[#111E22] rounded-2xl border border-[#D9E4E4] dark:border-white/10 p-6 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-11 h-11 rounded-xl bg-[#E6FAF5] dark:bg-[#14B8A6]/15 flex items-center justify-center">
                <Clock className="w-5 h-5 text-[#0F766E] dark:text-[#2ACBB6]" />
              </div>
              <span className="font-mono text-[11px] font-bold bg-[#E6FAF5] dark:bg-[#14B8A6]/15 text-[#0E5E58] dark:text-[#2ACBB6] px-2.5 py-1 rounded-full">
                Auto Overdue
              </span>
            </div>
            <h3 className="text-lg font-extrabold text-[#132A2C] dark:text-white">
              Live SLA Countdowns &amp; Cron
            </h3>
            <p className="text-sm text-[#516B6E] dark:text-slate-400">
              Real-time deadline countdowns, automated 15-minute overdue detection, and before/after photo resolution tracking.
            </p>
          </TiltedCard>

          <TiltedCard className="bg-white dark:bg-[#111E22] rounded-2xl border border-[#D9E4E4] dark:border-white/10 p-6 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-11 h-11 rounded-xl bg-orange-50 dark:bg-orange-500/15 flex items-center justify-center">
                <ShieldAlert className="w-5 h-5 text-[#F97316]" />
              </div>
              <span className="font-mono text-[11px] font-bold bg-orange-50 dark:bg-orange-500/15 text-[#EA580C] dark:text-[#FB923C] px-2.5 py-1 rounded-full">
                Direct Oversight
              </span>
            </div>
            <h3 className="text-lg font-extrabold text-[#132A2C] dark:text-white">
              Super Admin Audit &amp; Escalation Box
            </h3>
            <p className="text-sm text-[#516B6E] dark:text-slate-400">
              Super Admin inspects department work photos and remarks, and receives direct citizen complaints about department admins.
            </p>
          </TiltedCard>
        </div>
      </section>

      {/* SECTION 02: DARK DEPARTMENT MATRIX */}
      <section id="departments" className="bg-[#071115] text-white py-16 border-y border-teal-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs font-bold tracking-widest uppercase text-[#2ACBB6]">
                02 · DEPARTMENT SLA MATRIX
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">
                Every issue matched to its response team.
              </h2>
            </div>
            <span className="font-mono text-xs text-teal-300/80">
              0{selectedDept + 1} / 0{DEPARTMENTS_MATRIX.length}
            </span>
          </div>

          <div className="grid lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 space-y-2.5">
              {DEPARTMENTS_MATRIX.map((d, idx) => (
                <button
                  key={d.name}
                  type="button"
                  onClick={() => setSelectedDept(idx)}
                  className={`w-full text-left px-4 py-3.5 rounded-2xl border transition flex items-center justify-between ${
                    selectedDept === idx
                      ? "bg-[#11252B] border-[#2ACBB6] text-white"
                      : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-bold text-[#2ACBB6]">{d.num}</span>
                    <span className="font-bold text-sm">{t(`categories.${d.name}`, d.name)}</span>
                  </div>
                  <span className="font-mono text-[11px] text-[#FB923C]">{d.sla}</span>
                </button>
              ))}
            </div>

            <TiltedCard maxTilt={6} className="lg:col-span-7 bg-[#111E22] border border-white/10 rounded-3xl p-7 space-y-5">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-bold bg-[#14B8A6]/15 text-[#2ACBB6] px-3 py-1 rounded-full">
                  {activeDept.badge}
                </span>
                <span className="font-mono text-xs font-bold text-[#FB923C]">{activeDept.sla}</span>
              </div>
              <h3 className="text-2xl font-extrabold">
                {t(`categories.${activeDept.name}`, activeDept.name)}
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">{activeDept.desc}</p>
              <Link
                to={reportTarget}
                className="btn-tactile w-full inline-flex items-center justify-center gap-2 bg-[#F97316] hover:bg-[#EA580C] text-white font-bold py-3.5 rounded-full text-sm shadow-lg shadow-orange-500/20"
              >
                {t("landing.reportBtn")}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </TiltedCard>
          </div>
        </div>
      </section>

      {/* SECTION 03: VOICES FROM THE FIELD */}
      <section id="voices" className="max-w-5xl mx-auto px-4 sm:px-6 py-16 space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-bold tracking-widest uppercase text-[#0F766E] dark:text-[#2ACBB6]">
              03 · VOICES FROM THE FIELD
            </p>
            <h2 className="text-2xl font-extrabold text-[#132A2C] dark:text-white mt-1">
              Citizens &amp; Department Coordinators
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-[#516B6E] dark:text-slate-400 mr-2">
              0{quoteIdx + 1} / 0{TESTIMONIALS.length}
            </span>
            <button
              type="button"
              aria-label="Previous testimonial"
              onClick={() =>
                setQuoteIdx((i) => (i - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)
              }
              className="w-9 h-9 rounded-full border border-[#D9E4E4] dark:border-white/15 bg-white dark:bg-[#111E22] flex items-center justify-center hover:border-[#0F766E]"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Next testimonial"
              onClick={() => setQuoteIdx((i) => (i + 1) % TESTIMONIALS.length)}
              className="w-9 h-9 rounded-full border border-[#D9E4E4] dark:border-white/15 bg-white dark:bg-[#111E22] flex items-center justify-center hover:border-[#0F766E]"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-[#111E22] rounded-3xl border border-[#D9E4E4] dark:border-white/10 p-8 sm:p-10 shadow-sm space-y-5">
          <p className="font-serif italic text-xl sm:text-2xl text-[#132A2C] dark:text-slate-100 leading-relaxed">
            “{activeQuote.quote}”
          </p>
          <div className="text-xs font-bold text-[#0F766E] dark:text-[#2ACBB6]">
            {activeQuote.author} · <span className="text-[#516B6E] dark:text-slate-400 font-medium">{activeQuote.role}</span>
          </div>
        </div>
      </section>

      {/* FLOATING BOTTOM QUICK-JUMP DOCK */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 hidden sm:flex items-center gap-1.5 bg-white/90 dark:bg-[#111E22]/90 backdrop-blur-md border border-[#D9E4E4] dark:border-white/15 shadow-lg rounded-full px-2.5 py-1.5 text-xs font-semibold">
        <a href="#top" className="px-3 py-1.5 rounded-full bg-[#E6FAF5] dark:bg-[#14B8A6]/20 text-[#0F766E] dark:text-[#2ACBB6]">
          Top
        </a>
        <a href="#pillars" className="px-3 py-1.5 rounded-full text-[#516B6E] dark:text-slate-300 hover:text-[#0F766E]">
          Pillars
        </a>
        <a href="#departments" className="px-3 py-1.5 rounded-full text-[#516B6E] dark:text-slate-300 hover:text-[#0F766E]">
          Departments
        </a>
        <a href="#voices" className="px-3 py-1.5 rounded-full text-[#516B6E] dark:text-slate-300 hover:text-[#0F766E]">
          Voices
        </a>
        <Link
          to={reportTarget}
          className="inline-flex items-center gap-1 bg-[#F97316] hover:bg-[#EA580C] text-white font-bold px-3.5 py-1.5 rounded-full"
        >
          Report <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
