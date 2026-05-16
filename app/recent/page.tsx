import type { Metadata } from "next";
import { SavedToolsPage } from "@/components/tools/saved-tools-page";
import { tools } from "@/lib/tools";

export const metadata: Metadata = {
  title: "Recent Tools",
  description: "Recently used office tools saved locally in this browser."
};

export default function RecentPage() {
  return <SavedToolsPage kind="recent" tools={tools} />;
}
