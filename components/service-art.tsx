import Image, { type StaticImageData } from 'next/image'
import birthCertificate from '@/app/assets/icons/birth-certificate-icon.png'
import philhealth from '@/app/assets/icons/philhealth-icon.png'
import driversLicense from '@/app/assets/icons/drivers-license-icon.png'
import barangayClearance from '@/app/assets/icons/brgy-clearance-icon.png'
import { iconFor } from './service-icons'

const art: Record<string, StaticImageData> = {
  'birth-certificate': birthCertificate,
  philhealth,
  'drivers-license': driversLicense,
  'barangay-clearance': barangayClearance,
}

/**
 * A picture of the document each service gives you, so services are easy to
 * recognise at a glance. Decorative: the service name is always written next
 * to it. Next.js resizes the files, so phones download small versions.
 * Services without a picture fall back to their simple icon.
 */
export function ServiceArt({ slug, sizes, className = '', priority = false }: {
  slug: string
  sizes: string
  className?: string
  priority?: boolean
}) {
  const image = art[slug]
  if (!image) {
    const Icon = iconFor(slug)
    return <span className={`flex items-center justify-center text-tone ${className}`}><Icon size={36} aria-hidden="true" /></span>
  }
  return <Image src={image} alt="" sizes={sizes} priority={priority} className={`object-contain ${className}`} />
}
