import { Activity, BadgeDollarSign, BarChart3, Clock, MousePointerClick, Users } from "lucide-react";
import { tools, functionalTools, categories } from "@/lib/tools";

export function AdminDashboard() {
  const cards = [
    { label: "Total tools", value: tools.length, icon: BarChart3 },
    { label: "Working tools", value: functionalTools.length, icon: Activity },
    { label: "Categories", value: categories.length, icon: MousePointerClick },
    { label: "Revenue UI", value: "$4.8k", icon: BadgeDollarSign }
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium uppercase tracking-[0.18em] text-primary">Admin</p>
        <h1 className="mt-2 text-4xl font-semibold">Operations dashboard</h1>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="glass-panel rounded-2xl p-5">
            <card.icon className="h-5 w-5 text-primary" />
            <div className="mt-5 text-3xl font-semibold">{card.value}</div>
            <div className="text-sm text-muted-foreground">{card.label}</div>
          </div>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-[1fr_0.8fr]">
        <section className="glass-panel rounded-2xl p-5">
          <h2 className="text-xl font-semibold">Analytics tracking structure</h2>
          <div className="mt-4 space-y-3">
            {["tool_opened", "tool_exported", "favorite_added", "pricing_selected", "newsletter_subscribed"].map(
              (event, index) => (
                <div key={event} className="flex items-center justify-between rounded-xl border bg-background/70 p-3">
                  <span className="font-mono text-sm">{event}</span>
                  <span className="text-sm text-muted-foreground">{(index + 1) * 428} events</span>
                </div>
              )
            )}
          </div>
        </section>
        <section className="glass-panel rounded-2xl p-5">
          <h2 className="text-xl font-semibold">Team activity</h2>
          <div className="mt-4 space-y-3">
            {[
              [Users, "3 workspace admins"],
              [Clock, "12 recent exports"],
              [Activity, "PWA cache healthy"]
            ].map(([Icon, label]) => (
              <div key={label as string} className="flex items-center gap-3 rounded-xl border bg-background/70 p-3">
                <Icon className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium">{label as string}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
