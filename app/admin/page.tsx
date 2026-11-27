import type { Metadata } from "next";
import AdminGate from "@/components/admin/AdminGate";

export const metadata: Metadata = { title: "Registration review | LifeLine", robots: { index: false } };

export default function AdminPage() {
  return <AdminGate />;
}
