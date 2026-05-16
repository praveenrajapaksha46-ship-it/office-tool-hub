"use client";

import Link from "next/link";
import { ArrowUpRight, Heart } from "lucide-react";
import { useApp } from "@/components/providers/app-providers";
import { Button } from "@/components/ui/button";
import { iconForKind } from "@/components/tools/tool-icons";
import type { ToolDefinition } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ToolCard({ tool, compact = false }: { tool: ToolDefinition; compact?: boolean }) {
  const { favorites, toggleFavorite } = useApp();
  const Icon = iconForKind(tool.kind);
  const favorited = favorites.includes(tool.slug);

  return (
    <div className="group glass-panel relative rounded-2xl p-4 transition hover:-translate-y-1 hover:shadow-glow">
      <div className="flex items-start justify-between gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Icon className="h-5 w-5" />
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9"
          onClick={() => toggleFavorite(tool.slug)}
          aria-label={favorited ? "Remove favorite" : "Add favorite"}
        >
          <Heart className={cn("h-4 w-4", favorited && "fill-rose-500 text-rose-500")} />
        </Button>
      </div>
      <div className="mt-4 flex items-center gap-2">
        <span className="rounded-full bg-emerald-500/12 px-2.5 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-300">
          Working
        </span>
        {tool.premium ? <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">Premium</span> : null}
      </div>
      <h2 className="mt-3 text-lg font-semibold">{tool.name}</h2>
      <p className={cn("mt-2 text-sm leading-6 text-muted-foreground", compact && "line-clamp-2")}>{tool.description}</p>
      <Link
        href={`/tools/${tool.slug}`}
        className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary"
      >
        Open tool
        <ArrowUpRight className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </Link>
    </div>
  );
}
