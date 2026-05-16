import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppProviders } from "@/components/providers/app-providers";
import { PwaRegistrar } from "@/components/pwa-registrar";
import { AppShell } from "@/components/layout/app-shell";

export const metadata: Metadata = {
  title: {
    default: "Office Tool Hub",
    template: "%s | Office Tool Hub"
  },
  description:
    "A professional offline-first office productivity suite with 100+ real local browser tools for documents, PDFs, images, calculators, business workflows, and developer utilities.",
  keywords: [
    "office tools",
    "offline productivity",
    "PDF tools",
    "document tools",
    "developer tools",
    "business tools",
    "Next.js toolbox"
  ],
  applicationName: "Office Tool Hub",
  manifest: "/manifest.json",
  openGraph: {
    title: "Office Tool Hub",
    description: "100+ offline-first office productivity tools with local browser processing.",
    type: "website"
  }
};

export const viewport: Viewport = {
  themeColor: "#0ea5e9",
  width: "device-width",
  initialScale: 1
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <AppProviders>
          <PwaRegistrar />
          <AppShell>{children}</AppShell>
        </AppProviders>
      </body>
    </html>
  );
}
