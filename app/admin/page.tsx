import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin-dashboard";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  description: "Admin dashboard UI for tool analytics and monetization."
};

export default function AdminPage() {
  return <AdminDashboard />;
}
