"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BriefcaseBusiness,
  Clock,
  Heart,
  Home,
  HelpCircle,
  LayoutDashboard,
  MessageSquare,
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
  UserRound,
  Wrench,
  X
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useApp } from "@/components/providers/app-providers";
import { Button } from "@/components/ui/button";
import { tools } from "@/lib/tools";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Home", icon: Home },
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/tools", label: "Tools", icon: Wrench },
  { href: "/categories", label: "Categories", icon: LayoutDashboard },
  { href: "/favorites", label: "Favorites", icon: Heart },
  { href: "/recent", label: "Recent", icon: Clock },
  { href: "/pricing", label: "Pricing", icon: BriefcaseBusiness },
  { href: "/admin", label: "Admin", icon: BarChart3 },
  { href: "/profile", label: "Profile", icon: UserRound },
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/contact", label: "Contact", icon: MessageSquare },
  { href: "/faq", label: "FAQ", icon: HelpCircle }
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { theme, setTheme, notify } = useApp();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        const input = document.getElementById("global-search");
        input?.focus();
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "j") {
        event.preventDefault();
        setTheme(theme === "dark" ? "light" : "dark");
        notify("Theme toggled", `Switched to ${theme === "dark" ? "light" : "dark"} mode.`);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [notify, setTheme, theme]);

  const matches = useMemo(() => {
    const value = query.toLowerCase().trim();
    if (!value) return [];
    return tools
      .filter((tool) => `${tool.name} ${tool.description} ${tool.tags.join(" ")}`.toLowerCase().includes(value))
      .slice(0, 6);
  }, [query]);

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b bg-background/78 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1500px] items-center gap-3 px-4 py-3">
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu className="h-5 w-5" />
          </Button>
          <Link href="/" className="flex min-w-fit items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl premium-gradient text-white shadow-glow">
              <Wrench className="h-5 w-5" />
            </span>
            <span className="hidden text-base font-semibold sm:block">Office Tool Hub</span>
          </Link>
          <div className="relative ml-auto hidden w-full max-w-xl md:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              id="global-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search tools..."
              className="h-11 w-full rounded-full border bg-background/80 pl-10 pr-4 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
            {matches.length ? (
              <div className="absolute left-0 right-0 top-12 overflow-hidden rounded-2xl border bg-card shadow-panel">
                {matches.map((tool) => (
                  <Link
                    key={tool.slug}
                    href={`/tools/${tool.slug}`}
                    onClick={() => setQuery("")}
                    className="block border-b px-4 py-3 text-sm last:border-b-0 hover:bg-muted"
                  >
                    <span className="font-medium">{tool.name}</span>
                    <span className="ml-2 text-muted-foreground">{tool.description}</span>
                  </Link>
                ))}
              </div>
            ) : null}
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label="Toggle theme"
          >
            {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>
          <Button asChild className="hidden sm:inline-flex">
            <Link href="/tools">Launch</Link>
          </Button>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1500px] gap-5 px-4 py-5 lg:grid-cols-[17rem_1fr]">
        <aside className="sticky top-[5.25rem] hidden h-[calc(100svh-6.5rem)] overflow-y-auto rounded-2xl border bg-background/58 p-3 backdrop-blur-xl lg:block">
          <Sidebar pathname={pathname} />
        </aside>
        <main className="min-w-0 pb-12">{children}</main>
      </div>

      {open ? (
        <div className="fixed inset-0 z-50 bg-slate-950/50 lg:hidden" onClick={() => setOpen(false)}>
          <div className="h-full w-[min(20rem,86vw)] bg-background p-4" onClick={(event) => event.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <span className="font-semibold">Navigation</span>
              <Button variant="ghost" size="icon" onClick={() => setOpen(false)} aria-label="Close menu">
                <X className="h-5 w-5" />
              </Button>
            </div>
            <Sidebar pathname={pathname} onNavigate={() => setOpen(false)} />
          </div>
        </div>
      ) : null}

      <footer className="border-t bg-background/70 backdrop-blur">
        <div className="mx-auto flex max-w-[1500px] flex-col gap-3 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>Office Tool Hub. Local browser processing, offline-first storage, no paid keys.</p>
          <div className="flex gap-4">
            <Link href="/contact">Contact</Link>
            <Link href="/faq">FAQ</Link>
            <Link href="/pricing">Pricing</Link>
            <Link href="/settings">Settings</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function Sidebar({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return (
    <nav className="space-y-1">
      {navItems.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          onClick={onNavigate}
          className={cn(
            "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition hover:bg-muted",
            pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href))
              ? "bg-primary text-primary-foreground shadow-glow hover:bg-primary"
              : "text-muted-foreground"
          )}
        >
          <item.icon className="h-4 w-4" />
          {item.label}
        </Link>
      ))}
      <div className="mt-5 rounded-2xl border bg-card/70 p-4">
        <div className="text-sm font-semibold">Ad placement</div>
        <p className="mt-2 text-xs leading-5 text-muted-foreground">Responsive sponsor card surface with analytics hook.</p>
      </div>
    </nav>
  );
}
