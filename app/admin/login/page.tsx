import type { Metadata } from "next";
import AdminHeader from "@/components/admin/AdminHeader";
import AdminLogin from "@/components/admin/AdminLogin";

export const metadata: Metadata = { title: "Admin login | LifeLine", robots: { index: false } };

export default function AdminLoginPage() {
  return (
    <>
      <AdminHeader />
      <main className="px-4 py-10 sm:py-16">
        <AdminLogin />
      </main>
    </>
  );
}
