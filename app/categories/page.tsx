import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { categories, tools } from "@/lib/tools";
import { iconForCategory } from "@/components/tools/tool-icons";

export const metadata: Metadata = {
  title: "Categories",
  description: "Browse productivity tools by category."
};

export default function CategoriesPage() {
  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-medium uppercase tracking-[0.18em] text-primary">Categories</p>
        <h1 className="mt-2 text-4xl font-semibold">Tool collections</h1>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {categories.map((category) => {
          const Icon = iconForCategory(category.id);
          const count = tools.filter((tool) => tool.category === category.id).length;
          return (
            <Link
              key={category.id}
              href={`/tools?category=${category.id}`}
              className="glass-panel group rounded-2xl p-5 transition hover:-translate-y-1 hover:shadow-glow"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" />
                </div>
                <ArrowRight className="h-5 w-5 text-muted-foreground transition group-hover:translate-x-1 group-hover:text-primary" />
              </div>
              <h2 className="mt-5 text-xl font-semibold">{category.name}</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{category.description}</p>
              <p className="mt-4 text-sm font-medium text-primary">{count} tools</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
