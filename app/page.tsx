import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BarChart3,
  BriefcaseBusiness,
  FileText,
  Image,
  Lock,
  Sparkles,
  Zap
} from "lucide-react";
import { MotionDiv } from "@/components/motion-div";
import { ToolGrid } from "@/components/tools/tool-grid";
import { tools, categories, functionalTools } from "@/lib/tools";

const topTools = tools.filter((tool) => tool.featured).slice(0, 8);

export default function HomePage() {
  return (
    <div className="space-y-14">
      <section className="relative overflow-hidden rounded-[2rem] border bg-slate-950 text-white shadow-glow">
        <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(14,165,233,0.38),transparent_35%),linear-gradient(45deg,rgba(16,185,129,0.28),transparent_45%),linear-gradient(315deg,rgba(249,115,22,0.24),transparent_42%)]" />
        <div className="relative grid min-h-[calc(100svh-8.5rem)] gap-10 px-5 py-10 sm:px-8 lg:grid-cols-[1.02fr_0.98fr] lg:px-12 lg:py-12">
          <MotionDiv className="flex flex-col justify-center" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
            <div className="mb-5 flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-sm text-cyan-50 backdrop-blur">
              <Sparkles className="h-4 w-4 text-amber-300" />
              Offline-first office suite
            </div>
            <h1 className="max-w-4xl text-balance text-4xl font-semibold tracking-normal sm:text-6xl lg:text-7xl">
              Office Tool Hub
            </h1>
            <p className="mt-5 max-w-2xl text-pretty text-base leading-8 text-slate-200 sm:text-lg">
              A polished SaaS-style workspace with local PDF, document, image, calculator,
              productivity, business, internet, and developer tools. No paid keys. No AI APIs.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/tools"
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-slate-950 transition hover:-translate-y-0.5 hover:bg-cyan-50"
              >
                Open toolbox
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/pricing"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/15"
              >
                Pricing UI
              </Link>
            </div>
            <div className="mt-9 grid max-w-2xl grid-cols-3 gap-3 text-sm">
              {[
                ["100+", "tools"],
                [functionalTools.length.toString(), "working"],
                [categories.length.toString(), "categories"]
              ].map(([value, label]) => (
                <div key={label} className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur">
                  <div className="text-2xl font-semibold">{value}</div>
                  <div className="text-slate-300">{label}</div>
                </div>
              ))}
            </div>
          </MotionDiv>

          <MotionDiv
            className="flex items-center"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.12 }}
          >
            <div className="w-full overflow-hidden rounded-[1.5rem] border border-white/20 bg-white/10 p-3 shadow-2xl backdrop-blur">
              <div className="rounded-[1.1rem] bg-slate-950/72 p-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div>
                    <p className="text-sm text-slate-300">Command dashboard</p>
                    <h2 className="text-xl font-semibold">Today&apos;s workspace</h2>
                  </div>
                  <div className="rounded-full bg-emerald-400/15 px-3 py-1 text-sm text-emerald-200">Live</div>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {[
                    [FileText, "PDF Merge", "3 files queued", "bg-cyan-400/15 text-cyan-100"],
                    [Image, "Image Resizer", "Web export ready", "bg-emerald-400/15 text-emerald-100"],
                    [BarChart3, "Budget Planner", "May forecast", "bg-amber-400/15 text-amber-100"],
                    [BriefcaseBusiness, "CRM Board", "12 clients", "bg-rose-400/15 text-rose-100"]
                  ].map(([Icon, title, label, tone]) => (
                    <div key={title as string} className="rounded-2xl border border-white/10 bg-white/[0.07] p-4">
                      <div className={`mb-5 flex h-10 w-10 items-center justify-center rounded-xl ${tone}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="font-semibold">{title as string}</div>
                      <div className="text-sm text-slate-300">{label as string}</div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.07] p-4">
                  <div className="mb-3 flex items-center justify-between text-sm">
                    <span className="text-slate-300">Local processing</span>
                    <span className="text-cyan-200">92%</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/10">
                    <div className="h-2 w-[92%] rounded-full premium-gradient" />
                  </div>
                </div>
              </div>
            </div>
          </MotionDiv>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          [Lock, "Local-first", "Files stay in the browser for most tools, with offline storage for notes, planners, and dashboards."],
          [Zap, "Fast workflows", "Search, favorites, recent tools, keyboard shortcuts, export actions, and reusable layouts are built in."],
          [BadgeCheck, "Startup-ready UI", "Admin, profile, settings, pricing, affiliate, ad placement, and newsletter surfaces are included."]
        ].map(([Icon, title, body]) => (
          <div key={title as string} className="glass-panel rounded-2xl p-5">
            <Icon className="mb-4 h-6 w-6 text-primary" />
            <h2 className="text-lg font-semibold">{title as string}</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{body as string}</p>
          </div>
        ))}
      </section>

      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.18em] text-primary">Featured tools</p>
            <h2 className="mt-2 text-3xl font-semibold">Open, use, export, repeat</h2>
          </div>
          <Link href="/tools" className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
            Browse all tools <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <ToolGrid tools={topTools} compact />
      </section>
    </div>
  );
}
