"use client";

import { useSearchParams } from "next/navigation";
import { Clock, Heart, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { useApp } from "@/components/providers/app-providers";
import { ToolGrid } from "@/components/tools/tool-grid";
import { categories } from "@/lib/tools";
import type { CategoryId, ToolDefinition } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ToolsDashboard({ initialTools }: { initialTools: ToolDefinition[] }) {
  const searchParams = useSearchParams();
  const initialCategory = (searchParams.get("category") as CategoryId | null) ?? "all";
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryId | "all">(initialCategory);
  const { favorites, recent } = useApp();

  const filtered = useMemo(() => {
    const normalized = query.toLowerCase().trim();
    return initialTools.filter((tool) => {
      const matchesCategory = category === "all" || tool.category === category;
      const matchesQuery =
        !normalized || `${tool.name} ${tool.description} ${tool.tags.join(" ")}`.toLowerCase().includes(normalized);
      return matchesCategory && matchesQuery;
    });
  }, [category, initialTools, query]);

  const favoriteTools = initialTools.filter((tool) => favorites.includes(tool.slug));
  const recentTools = recent.map((slug) => initialTools.find((tool) => tool.slug === slug)).filter(Boolean) as ToolDefinition[];

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-[1.7rem] border bg-slate-950 text-white shadow-glow">
        <div className="bg-[linear-gradient(135deg,rgba(14,165,233,0.42),transparent_42%),linear-gradient(315deg,rgba(16,185,129,0.24),transparent_38%)] p-6 sm:p-8">
          <p className="text-sm font-medium uppercase tracking-[0.18em] text-cyan-200">Dashboard</p>
          <h1 className="mt-2 text-4xl font-semibold">Tools dashboard</h1>
          <p className="mt-3 max-w-3xl text-slate-200">
            Search all tools, filter by category, pin favorites, and jump back into recent work.
          </p>
          <div className="relative mt-6 max-w-2xl">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="h-13 w-full rounded-2xl border border-white/10 bg-white/10 py-4 pl-12 pr-4 outline-none backdrop-blur placeholder:text-slate-300 focus:ring-2 focus:ring-cyan-300"
              placeholder="Search PDF, invoice, JSON, timer..."
            />
          </div>
        </div>
      </section>

      <div className="grid gap-5 xl:grid-cols-[15rem_1fr]">
        <aside className="glass-panel h-fit rounded-2xl p-3">
          <button
            onClick={() => setCategory("all")}
            className={cn(
              "mb-1 flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-medium",
              category === "all" ? "bg-primary text-primary-foreground" : "hover:bg-muted"
            )}
          >
            All tools <span>{initialTools.length}</span>
          </button>
          {categories.map((item) => {
            const count = initialTools.filter((tool) => tool.category === item.id).length;
            return (
              <button
                key={item.id}
                onClick={() => setCategory(item.id)}
                className={cn(
                  "mb-1 flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-medium",
                  category === item.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"
                )}
              >
                {item.name} <span>{count}</span>
              </button>
            );
          })}
        </aside>

        <div className="space-y-6">
          <div className="grid gap-4 lg:grid-cols-2">
            <MiniRail title="Favorites" icon={<Heart className="h-4 w-4" />} tools={favoriteTools} empty="Pin tools from any card." />
            <MiniRail title="Recently used" icon={<Clock className="h-4 w-4" />} tools={recentTools} empty="Open a tool to fill this rail." />
          </div>
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold">{filtered.length} tools</h2>
            <span className="text-sm text-muted-foreground">Offline-first local processing</span>
          </div>
          <ToolGrid tools={filtered} />
        </div>
      </div>
    </div>
  );
}

function MiniRail({
  title,
  icon,
  tools,
  empty
}: {
  title: string;
  icon: React.ReactNode;
  tools: ToolDefinition[];
  empty: string;
}) {
  return (
    <section className="glass-panel rounded-2xl p-4">
      <h2 className="flex items-center gap-2 text-sm font-semibold">
        {icon}
        {title}
      </h2>
      {tools.length ? (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1 scrollbar-thin">
          {tools.slice(0, 8).map((tool) => (
            <a
              key={tool.slug}
              href={`/tools/${tool.slug}`}
              className="min-w-44 rounded-xl border bg-background/70 p-3 text-sm font-medium hover:bg-muted"
            >
              {tool.name}
            </a>
          ))}
        </div>
      ) : (
        <p className="mt-3 text-sm text-muted-foreground">{empty}</p>
      )}
    </section>
  );
}
