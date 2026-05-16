import type { Metadata } from "next";
import { Award, Clock, Heart, UserRound } from "lucide-react";

export const metadata: Metadata = {
  title: "Profile",
  description: "User profile UI for the toolbox."
};

export default function ProfilePage() {
  return (
    <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
      <section className="glass-panel rounded-2xl p-6">
        <div className="flex h-20 w-20 items-center justify-center rounded-3xl premium-gradient text-white">
          <UserRound className="h-10 w-10" />
        </div>
        <h1 className="mt-5 text-3xl font-semibold">Office Pro</h1>
        <p className="mt-2 text-muted-foreground">Local profile with saved preferences, favorites, and recent tools.</p>
        <div className="mt-6 grid grid-cols-3 gap-3">
          {[
            [Heart, "18", "Favorites"],
            [Clock, "42", "Recent"],
            [Award, "Pro", "Plan"]
          ].map(([Icon, value, label]) => (
            <div key={label as string} className="rounded-xl border bg-background/70 p-3 text-center">
              <Icon className="mx-auto h-4 w-4 text-primary" />
              <div className="mt-2 font-semibold">{value as string}</div>
              <div className="text-xs text-muted-foreground">{label as string}</div>
            </div>
          ))}
        </div>
      </section>
      <section className="glass-panel rounded-2xl p-6">
        <h2 className="text-xl font-semibold">Activity timeline</h2>
        <div className="mt-4 space-y-3">
          {["Compressed images", "Generated invoice", "Validated JSON", "Updated daily planner"].map((item, index) => (
            <div key={item} className="flex items-center gap-3 rounded-xl border bg-background/70 p-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                {index + 1}
              </div>
              <div>
                <p className="font-medium">{item}</p>
                <p className="text-sm text-muted-foreground">Saved locally in this browser</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
