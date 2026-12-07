import Image from 'next/image'
import { cn } from '@/lib/cn'
import { initials } from '@/lib/people'
import type { ImageRef } from '@/lib/types'

/**
 * A person's photo, or an initials tile when none exists — almost always the
 * latter here (only the Managing Director has a confirmed portrait on file).
 * One flat brand tint for every initials tile rather than a colour per
 * department: the site's palette reserves its only other hues (the logo's
 * indigo/cyan/green) for the brand mark itself ("logo-only. never used for
 * text" — globals.css), so a tasteful multi-colour avatar set would mean
 * inventing tokens outside that system rather than reusing it.
 */
export function Avatar({
  name,
  photo,
  size = 'md',
  className,
}: {
  name: string
  photo?: ImageRef
  size?: 'sm' | 'md' | 'lg'
  className?: string
}) {
  const sizes = {
    sm: 'size-10 text-[13px]',
    md: 'size-14 text-[16px]',
    lg: 'size-20 text-[22px]',
  }

  return (
    <div
      className={cn(
        'relative shrink-0 overflow-hidden rounded-full bg-brand-100 ring-1 ring-rule',
        sizes[size],
        className,
      )}
    >
      {photo ? (
        <Image
          src={photo.src}
          alt=""
          fill
          sizes="80px"
          className="object-cover"
        />
      ) : (
        <span
          className="flex h-full w-full items-center justify-center font-display font-semibold text-brand-700"
          aria-hidden="true"
        >
          {initials(name)}
        </span>
      )}
    </div>
  )
}
