import type { Metadata } from "next";
import AuthForm from "@/components/hospital/AuthForm";
import { PortalHeader } from "@/components/hospital/ui";

export const metadata: Metadata = { title: "Register Hospital | LifeLine" };

export default function RegisterPage() {
  return (
    <>
      <PortalHeader />
      <main className="px-4 py-8 sm:py-12">
        <AuthForm mode="register" />
      </main>
    </>
  );
}
