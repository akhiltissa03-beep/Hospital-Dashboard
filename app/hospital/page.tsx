import type { Metadata } from "next";
import HospitalGate from "@/components/hospital/HospitalGate";

export const metadata: Metadata = { title: "Hospital Portal | LifeLine" };

export default function HospitalPage() {
  return <HospitalGate />;
}
