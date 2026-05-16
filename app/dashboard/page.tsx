import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Database, LayoutDashboard, Lock, Sparkles } from "lucide-react";
import { categories, functionalTools, tools } from "@/lib/tools";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Office Tool Hub dashboard with local productivity metrics."
};

const stats = [
  { icon: LayoutDashboard, label: "Tools", value: tools.length },
  { icon: BadgeCheck, label: "Working", value: functionalTools.length },
  { icon: Sparkles, label: "Categories", value: categories.length },
  { icon: Database, label: "Storage", value: "IndexedDB" }
];

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-[1.7rem] border bg-slate-950 text-white shadow-glow">
        <div className="bg-[linear-gradient(135deg,rgba(14,165,233,0.38),transparent_42%),linear-gradient(315deg,rgba(16,185,129,0.26),transparent_36%)] p-6 sm:p-8">
          <p className="text-sm font-medium uppercase tracking-[0.18em] text-cyan-200">Dashboard</p>
          <h1 className="mt-2 text-4xl font-semibold">Office Tool Hub command center</h1>
          <p className="mt-3 max-w-3xl text-slate-200">
            Real browser tools, local file processing, IndexedDB-backed workspaces, and export-ready workflows.
          </p>
        </div>
      </section>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ icon: Icon, label, value }) => (
          <div key={label} className="glass-panel rounded-2xl p-5">
            <Icon className="h-5 w-5 text-primary" />
            <div className="mt-5 text-3xl font-semibold">{value as string | number}</div>
            <div className="text-sm text-muted-foreground">{label}</div>
          </div>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-[1fr_0.8fr]">
        <section className="glass-panel rounded-2xl p-5">
          <h2 className="text-xl font-semibold">Production readiness</h2>
          <div className="mt-4 space-y-3">
            {["No paid APIs", "No API keys", "Local exports", "Responsive layouts", "PWA manifest"].map((item) => (
              <div key={item} className="flex items-center gap-3 rounded-xl border bg-background/70 p-3">
                <Lock className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium">{item}</span>
              </div>
            ))}
          </div>
        </section>
        <section className="glass-panel rounded-2xl p-5">
          <h2 className="text-xl font-semibold">Quick actions</h2>
          <div className="mt-4 space-y-2">
            {[
              ["/tools", "Browse all tools"],
              ["/favorites", "Open favorites"],
              ["/recent", "Open recent tools"],
              ["/settings", "Workspace settings"]
            ].map(([href, label]) => (
              <Link key={href} href={href} className="flex items-center justify-between rounded-xl border bg-background/70 p-3 text-sm font-semibold hover:bg-muted">
                {label}
                <ArrowRight className="h-4 w-4" />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
