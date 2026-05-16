"use client";

import { Clock, Heart } from "lucide-react";
import { ToolGrid } from "@/components/tools/tool-grid";
import { useApp } from "@/components/providers/app-providers";
import type { ToolDefinition } from "@/lib/types";

export function SavedToolsPage({ kind, tools }: { kind: "favorites" | "recent"; tools: ToolDefinition[] }) {
  const { favorites, recent } = useApp();
  const ordered =
    kind === "favorites"
      ? favorites.map((slug) => tools.find((tool) => tool.slug === slug)).filter(Boolean)
      : recent.map((slug) => tools.find((tool) => tool.slug === slug)).filter(Boolean);
  const selected = ordered as ToolDefinition[];
  const Icon = kind === "favorites" ? Heart : Clock;

  return (
    <div className="space-y-6">
      <section className="glass-panel rounded-2xl p-6">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Icon className="h-6 w-6" />
        </div>
        <p className="mt-5 text-sm font-medium uppercase tracking-[0.18em] text-primary">
          {kind === "favorites" ? "Pinned tools" : "Recent activity"}
        </p>
        <h1 className="mt-2 text-4xl font-semibold">{kind === "favorites" ? "Favorite Tools" : "Recent Tools"}</h1>
        <p className="mt-3 text-muted-foreground">
          {kind === "favorites"
            ? "Your locally saved favorite tools stay in this browser."
            : "Tools you open are tracked locally for quick return visits."}
        </p>
      </section>
      <ToolGrid tools={selected} />
    </div>
  );
}
