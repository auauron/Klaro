import { Building2, Car, FileText, HeartPulse, Landmark, type LucideIcon } from 'lucide-react'

/** A recognizable icon for each service, so cards are easy to tell apart at a glance. */
const serviceIcons: Record<string, LucideIcon> = {
  'birth-certificate': FileText,
  philhealth: HeartPulse,
  'drivers-license': Car,
  'barangay-clearance': Building2,
}

export function iconFor(slug: string): LucideIcon {
  return serviceIcons[slug] ?? Landmark
}
