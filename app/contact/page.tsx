import type { Metadata } from "next";
import { Mail, MapPin, MessageSquare, Phone } from "lucide-react";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact page for Office Tool Hub."
};

export default function ContactPage() {
  return (
    <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
      <section className="glass-panel rounded-2xl p-6">
        <p className="text-sm font-medium uppercase tracking-[0.18em] text-primary">Contact</p>
        <h1 className="mt-2 text-4xl font-semibold">Talk to Office Tool Hub</h1>
        <p className="mt-3 text-muted-foreground">
          This is a production-ready static contact surface with local validation and no third-party form API dependency.
        </p>
        <div className="mt-6 space-y-3 text-sm">
          {[
            [Mail, "hello@officetoolhub.local"],
            [Phone, "+1 555 0148"],
            [MapPin, "Remote-first office suite"],
            [MessageSquare, "Response target: one business day"]
          ].map(([Icon, label]) => (
            <div key={label as string} className="flex items-center gap-3 rounded-xl border bg-background/70 p-3">
              <Icon className="h-4 w-4 text-primary" />
              {label as string}
            </div>
          ))}
        </div>
      </section>
      <form className="glass-panel rounded-2xl p-6">
        <label className="text-sm font-medium">Name</label>
        <input className="mt-2 h-11 w-full rounded-xl border bg-background px-3 outline-none focus:ring-2 focus:ring-ring" required />
        <label className="mt-4 block text-sm font-medium">Email</label>
        <input className="mt-2 h-11 w-full rounded-xl border bg-background px-3 outline-none focus:ring-2 focus:ring-ring" type="email" required />
        <label className="mt-4 block text-sm font-medium">Message</label>
        <textarea className="mt-2 min-h-40 w-full rounded-xl border bg-background px-3 py-3 outline-none focus:ring-2 focus:ring-ring" required />
        <button className="mt-4 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground" type="submit">
          Save draft locally
        </button>
      </form>
    </div>
  );
}
