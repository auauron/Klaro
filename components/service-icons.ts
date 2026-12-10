import { Building2, Car, FileText, HeartPulse, Landmark, type LucideIcon } from 'lucide-react'

/** A recognizable icon for each service, so cards are easy to tell apart at a glance. */
const serviceIcons: Record<string, LucideIcon> = {
  'birth-certificate': FileText,
  philhealth: HeartPulse,
  'drivers-license': Car,
  'barangay-clearance': Building2,
}

/** A color for each service. Always paired with its icon and name, never the only clue. */
const serviceTones: Record<string, string> = {
  'birth-certificate': 'tone-blue',
  philhealth: 'tone-green',
  'drivers-license': 'tone-orange',
  'barangay-clearance': 'tone-purple',
}

export function iconFor(slug: string): LucideIcon {
  return serviceIcons[slug] ?? Landmark
}

export function toneFor(slug: string): string {
  return serviceTones[slug] ?? 'tone-teal'
}
