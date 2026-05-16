import type { Metadata } from "next";
import { SettingsPanel } from "@/components/settings-panel";

export const metadata: Metadata = {
  title: "Settings",
  description: "Theme, storage, and personalization settings."
};

export default function SettingsPage() {
  return <SettingsPanel />;
}
