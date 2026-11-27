import type { FacilityResult, FacilityType, ResourceType } from "./types";

/**
 * The shapes of what the LifeLine backend (the API folder) sends. Types only: this website has no database and
 * no server logic of its own. If the backend changes a response, change it here too.
 */

export type ReviewStatus = "PENDING" | "VERIFIED" | "REJECTED";

export interface StoredItem {
  resourceType: ResourceType;
  subType?: string;
  total: number;
  available: number;
  lastUpdatedAt: string; // ISO
}

/** A hospital as the backend returns it (never includes the password). `id` is the public crypt_id. */
export interface PublicHospital {
  id: string;
  name: string;
  type: FacilityType;
  registrationNo: string;
  address: string;
  phone: string;
  altPhone: string;
  lat: number;
  lng: number;
  email: string;
  status: ReviewStatus;
  statusNote: string;
  verifiedAt: string | null;
  createdAt: string;
  inventory: StoredItem[];
}

export interface Summary {
  facilities: number;
  available: number;
  low: number;
  full: number;
  stale: number;
}

export interface AvailabilityPage {
  facilities: FacilityResult[];
  hasMore: boolean;
  /** matches for the current search (first page only) */
  total: number | null;
  /** the real number of matches is higher than `total` */
  totalCapped: boolean;
  /** district counters (first page only) */
  summary: Summary | null;
}

export type Kind = "DOCTOR" | "EMPLOYEE";

export interface Doctor {
  id: string;
  kind: Kind;
  name: string;
  specialty: string;
  qualification: string;
  phone: string;
  createdAt: string;
}

export interface Attendance {
  doctorId: string;
  day: string; // YYYY-MM-DD (India)
  checkIn: string | null; // ISO (UTC)
  checkOut: string | null;
}

export interface Patient {
  id: string; // P000001, the hospital's own running number
  date: string; // 2026-11-23 (India date)
  time: string; // 09:41 AM
  name: string;
  phone: string;
  age: number;
  gender: "Male" | "Female" | "Other";
  address: string;
  visitType: "OPD" | "Emergency" | "Admission";
  /** the service allotted to the patient, like "ICU Bed" or "Blood O+" (empty when none) */
  service: string;
  quantity: number;
  status: "Allotted" | "Released" | "";
  releasedAt: string; // "2026-11-23 04:10 PM"
}
