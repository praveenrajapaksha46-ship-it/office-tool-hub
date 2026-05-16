import type { Metadata } from "next";
import { SavedToolsPage } from "@/components/tools/saved-tools-page";
import { tools } from "@/lib/tools";

export const metadata: Metadata = {
  title: "Favorites",
  description: "Favorite office tools saved locally in this browser."
};

export default function FavoritesPage() {
  return <SavedToolsPage kind="favorites" tools={tools} />;
}
