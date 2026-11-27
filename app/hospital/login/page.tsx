import type { Metadata } from "next";
import AuthForm from "@/components/hospital/AuthForm";
import { PortalHeader } from "@/components/hospital/ui";

export const metadata: Metadata = { title: "Hospital Login | LifeLine" };

export default function LoginPage() {
  return (
    <>
      <PortalHeader />
      <main className="px-4 py-8 sm:py-12">
        <AuthForm mode="login" />
      </main>
    </>
  );
}
