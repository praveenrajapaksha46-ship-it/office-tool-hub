"use client";

import Link from "next/link";
import { ArrowLeft, BadgeCheck, Heart, Shield, Sparkles } from "lucide-react";
import { useEffect } from "react";
import { useApp } from "@/components/providers/app-providers";
import { Button } from "@/components/ui/button";
import { ToolRenderer } from "@/components/tools/tool-renderer";
import { iconForKind } from "@/components/tools/tool-icons";
import type { ToolDefinition } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ToolPageClient({ tool }: { tool: ToolDefinition }) {
  const { favorites, toggleFavorite, recordToolUse } = useApp();
  const Icon = iconForKind(tool.kind);
  const favorited = favorites.includes(tool.slug);

  useEffect(() => {
    recordToolUse(tool);
  }, [recordToolUse, tool]);

  return (
    <div className="space-y-5">
      <Link href="/tools" className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-primary">
        <ArrowLeft className="h-4 w-4" />
        All tools
      </Link>
      <section className="overflow-hidden rounded-[1.6rem] border bg-slate-950 text-white shadow-glow">
        <div className="bg-[linear-gradient(135deg,rgba(14,165,233,0.42),transparent_44%),linear-gradient(315deg,rgba(249,115,22,0.18),transparent_36%)] p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-3xl">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-cyan-100">
                <Icon className="h-6 w-6" />
              </div>
              <h1 className="mt-5 text-4xl font-semibold">{tool.name}</h1>
              <p className="mt-3 text-slate-200">{tool.description}</p>
              <div className="mt-5 flex flex-wrap gap-2 text-sm">
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/15 px-3 py-1 font-medium text-emerald-100">
                  <BadgeCheck className="h-4 w-4" />
                  Fully working
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-slate-100">
                  <Shield className="h-4 w-4" />
                  No API keys
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-slate-100">
                  <Sparkles className="h-4 w-4" />
                  Local browser processing
                </span>
              </div>
            </div>
            <Button variant="dark" onClick={() => toggleFavorite(tool.slug)}>
              <Heart className={cn("h-4 w-4", favorited && "fill-rose-500 text-rose-500")} />
              {favorited ? "Favorited" : "Favorite"}
            </Button>
          </div>
        </div>
      </section>
      <ToolRenderer tool={tool} />
    </div>
  );
}
