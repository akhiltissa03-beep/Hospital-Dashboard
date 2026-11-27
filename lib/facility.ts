import type { FacilityType } from "./types";

/** The kinds of facility a hospital can register as, and how each is shown on screen. */
export const FACILITY_TYPES: FacilityType[] = ["GOVT_HOSPITAL", "PRIVATE_HOSPITAL", "MEDICAL_COLLEGE", "BLOOD_BANK", "CHC"];

export const FACILITY_TYPE_LABEL: Record<FacilityType, string> = {
  GOVT_HOSPITAL: "Government Hospital",
  PRIVATE_HOSPITAL: "Private Hospital",
  MEDICAL_COLLEGE: "Medical College Hospital",
  BLOOD_BANK: "Blood Bank",
  CHC: "Community Health Centre",
};
