import type { Metadata } from "next";
import { Suspense } from "react";
import { ToolsDashboard } from "@/components/tools/tools-dashboard";
import { tools } from "@/lib/tools";

export const metadata: Metadata = {
  title: "Tools Dashboard",
  description: "Search and launch 100+ offline-first productivity tools."
};

export default function ToolsPage() {
  return (
    <Suspense
      fallback={
        <div className="glass-panel rounded-2xl p-8">
          <div className="h-8 w-56 animate-pulse rounded-full bg-muted" />
          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="h-44 animate-pulse rounded-2xl bg-muted" />
            ))}
          </div>
        </div>
      }
    >
      <ToolsDashboard initialTools={tools} />
    </Suspense>
  );
}
