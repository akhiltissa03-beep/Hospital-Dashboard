export interface Place {
  name: string;
  lat: number;
  lng: number;
}

/** Popular Nagpur areas (approximate centre points) for the quick-pick list. */
export const NAGPUR_AREAS: Place[] = [
  { name: "Sitabuldi", lat: 21.1465, lng: 79.083 },
  { name: "Sadar", lat: 21.162, lng: 79.082 },
  { name: "Civil Lines", lat: 21.158, lng: 79.074 },
  { name: "Dharampeth", lat: 21.135, lng: 79.07 },
  { name: "Dhantoli", lat: 21.137, lng: 79.077 },
  { name: "Medical Square", lat: 21.1262, lng: 79.0993 },
  { name: "Mominpura", lat: 21.153, lng: 79.101 },
  { name: "Itwari", lat: 21.145, lng: 79.115 },
  { name: "Sakkardara", lat: 21.116, lng: 79.117 },
  { name: "Manish Nagar", lat: 21.095, lng: 79.078 },
  { name: "Khamla", lat: 21.1185, lng: 79.064 },
  { name: "Besa", lat: 21.068, lng: 79.119 },
  { name: "Hingna", lat: 21.1, lng: 78.98 },
  { name: "Kamptee", lat: 21.2333, lng: 79.2 },
];

export const NAGPUR_CENTER: [number, number] = [21.1458, 79.0882];
