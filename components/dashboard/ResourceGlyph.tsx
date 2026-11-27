import {
  Bed,
  BedDouble,
  Droplet,
  Gauge,
  HeartPulse,
  ShieldAlert,
  Waves,
  Wind,
  type LucideIcon,
} from "lucide-react";
import type { ResourceType } from "@/lib/types";

const GLYPH: Record<ResourceType, { Icon: LucideIcon; color: string }> = {
  ICU_BED: { Icon: HeartPulse, color: "text-indigo-600" },
  HDU_BED: { Icon: BedDouble, color: "text-purple-600" },
  GENERAL_BED: { Icon: Bed, color: "text-blue-600" },
  OXYGEN_BED: { Icon: Wind, color: "text-cyan-600" },
  VENTILATOR: { Icon: Gauge, color: "text-pink-600" },
  BLOOD: { Icon: Droplet, color: "text-rose-600" },
  ANTIVENOM: { Icon: ShieldAlert, color: "text-emerald-600" },
  DIALYSIS: { Icon: Waves, color: "text-sky-600" },
};

/** Coloured line icon for a resource type. */
export default function ResourceGlyph({ type, className = "size-4" }: { type: ResourceType; className?: string }) {
  const { Icon, color } = GLYPH[type];
  return <Icon aria-hidden className={`${className} ${color}`} />;
}
