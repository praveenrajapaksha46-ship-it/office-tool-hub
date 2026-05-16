"use client";

import type { ToolDefinition } from "@/lib/types";
import { ToolCard } from "@/components/tools/tool-card";

export function ToolGrid({ tools, compact = false }: { tools: ToolDefinition[]; compact?: boolean }) {
  if (!tools.length) {
    return (
      <div className="glass-panel rounded-2xl p-10 text-center">
        <h2 className="text-xl font-semibold">No tools found</h2>
        <p className="mt-2 text-sm text-muted-foreground">Try a different search or category.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
      {tools.map((tool) => (
        <ToolCard key={tool.slug} tool={tool} compact={compact} />
      ))}
    </div>
  );
}
