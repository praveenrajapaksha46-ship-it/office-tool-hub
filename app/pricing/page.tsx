import type { Metadata } from "next";
import { BadgeCheck, Gem, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Subscription pricing UI for monetization experiments."
};

const tiers = [
  {
    name: "Free",
    price: "$0",
    icon: BadgeCheck,
    features: ["100+ browser tools", "Offline notes", "Favorites and recent tools", "PWA install"]
  },
  {
    name: "Pro UI",
    price: "$9",
    icon: Gem,
    highlighted: true,
    features: ["Premium badge surfaces", "Export presets", "Team dashboard UI", "Priority workspace themes"]
  },
  {
    name: "Business",
    price: "$29",
    icon: ShieldCheck,
    features: ["Admin dashboard", "Affiliate sections", "Analytics hooks", "Custom brand panels"]
  }
];

export default function PricingPage() {
  return (
    <div className="space-y-8">
      <div className="max-w-3xl">
        <p className="text-sm font-medium uppercase tracking-[0.18em] text-primary">Monetization</p>
        <h1 className="mt-2 text-4xl font-semibold">Subscription pricing page</h1>
        <p className="mt-3 text-muted-foreground">
          Ready-to-wire pricing, ad placements, newsletter capture, affiliate product cards, and analytics event names.
        </p>
      </div>
      <div className="grid gap-5 lg:grid-cols-3">
        {tiers.map((tier) => (
          <div
            key={tier.name}
            className={`rounded-2xl border p-6 shadow-panel ${
              tier.highlighted ? "premium-gradient text-white" : "glass-panel"
            }`}
          >
            <tier.icon className="h-7 w-7" />
            <h2 className="mt-5 text-2xl font-semibold">{tier.name}</h2>
            <div className="mt-3 text-4xl font-semibold">
              {tier.price}
              <span className="text-base font-medium opacity-75">/mo</span>
            </div>
            <button className="mt-6 w-full rounded-xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 dark:bg-white dark:text-slate-950">
              Select plan
            </button>
            <ul className="mt-6 space-y-3 text-sm">
              {tier.features.map((feature) => (
                <li key={feature} className="flex gap-2">
                  <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0" />
                  {feature}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <section className="grid gap-5 lg:grid-cols-[1fr_0.8fr]">
        <div className="glass-panel rounded-2xl p-6">
          <h2 className="text-xl font-semibold">Affiliate products</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {["Ergonomic desk kit", "Business template pack", "Cloud backup partner"].map((item) => (
              <div key={item} className="rounded-xl border bg-background/70 p-4">
                <p className="font-medium">{item}</p>
                <p className="mt-2 text-sm text-muted-foreground">Placement card with outbound tracking hook.</p>
              </div>
            ))}
          </div>
        </div>
        <form className="glass-panel rounded-2xl p-6">
          <h2 className="text-xl font-semibold">Newsletter</h2>
          <input
            className="mt-4 w-full rounded-xl border bg-background px-4 py-3 outline-none focus:ring-2 focus:ring-ring"
            placeholder="you@company.com"
            type="email"
          />
          <button className="mt-3 w-full rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground">
            Join waitlist
          </button>
        </form>
      </section>
    </div>
  );
}
