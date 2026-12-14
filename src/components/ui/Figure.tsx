import Image from 'next/image'
import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import type { ImageRef } from '@/lib/types'

/**
 * A photograph on the page.
 *
 * Framed the way every other surface on this site is framed - a hairline, a
 * small radius, no shadow at rest. The image is the content, so nothing is
 * drawn on top of it and nothing crops it to a fashionable ratio: `aspect`
 * is opt-in, and without it the frame takes the picture's own proportions.
 */
export function Figure({
  image,
  caption,
  aspect,
  fill = false,
  sizes = '(min-width: 768px) 50vw, 100vw',
  priority = false,
  className,
  imageClassName,
}: {
  image: ImageRef
  caption?: ReactNode
  /** e.g. `'16 / 9'`. Omit to keep the source proportions. */
  aspect?: string
  /**
   * Stretch to the height of whatever it sits beside instead of keeping the
   * source proportions - for a grid row where the photo should match a
   * sibling column's height rather than dictate its own. The caller supplies
   * that height (a `lg:items-stretch` grid row, typically); `Figure` just
   * fills it and crops.
   */
  fill?: boolean
  sizes?: string
  priority?: boolean
  className?: string
  /**
   * Extra classes on the `<Image>` itself - e.g. a `max-h` cap for a very
   * tall portrait photo that would otherwise dictate the whole section's
   * height. Doesn't crop: pair with `object-contain` so the full photo still
   * shows, just bounded.
   */
  imageClassName?: string
}) {
  return (
    <figure className={cn('m-0 flex flex-col gap-2.5', fill && 'h-full', className)}>
      <div
        className={cn(
          'relative overflow-hidden rounded-md border border-rule bg-paper-2',
          fill && 'flex-1',
          // A bounded (e.g. `imageClassName`-capped) photo renders narrower
          // than the column it sits in - `w-fit` shrinks the frame to match
          // it instead of leaving pale empty gutters on either side.
          !fill && imageClassName && 'w-fit mx-auto',
        )}
      >
        <Image
          src={image.src}
          alt={image.alt}
          {...(fill
            ? { fill: true as const }
            : { width: image.width ?? 1200, height: image.height ?? 800 })}
          sizes={sizes}
          priority={priority}
          className={cn(
            fill ? 'object-cover' : 'block h-auto',
            // `imageClassName` (e.g. a `max-h` cap) sets its own width -
            // skip the default `w-full` so the two don't fight over which
            // wins in the generated stylesheet.
            !fill && !imageClassName && 'w-full',
            aspect && 'object-cover',
            imageClassName,
          )}
          style={aspect && !fill ? { aspectRatio: aspect } : undefined}
        />
      </div>
      {caption && (
        <figcaption className="text-[14px] leading-snug text-ink-500">{caption}</figcaption>
      )}
    </figure>
  )
}

/**
 * The image half of a card, above the card's own padding.
 *
 * Kept separate from `Figure` because a card thumbnail is not a figure: it has
 * no caption, it is cropped to a common ratio so a grid of them lines up, and
 * it never carries the pending-photography tag - twenty of those stacked down
 * the equipment catalogue would be the loudest thing on the page.
 */
export function CardImage({
  image,
  aspect = '3 / 2',
  sizes = '(min-width: 1280px) 22vw, (min-width: 768px) 33vw, 100vw',
  bleed = '-mx-7 -mt-7 sm:-mx-8 sm:-mt-8 rounded-t-lg',
}: {
  image: ImageRef
  aspect?: string
  sizes?: string
  /**
   * Negative margins that pull the image out to the card's edge, plus the
   * radius that matches the card it is sitting in. Cards on this site do not
   * share one padding - the service card is `p-7 sm:p-8`, the catalogue card
   * `p-6` - and an image that is bled by the wrong amount leaves a visible
   * sliver of card on three sides.
   */
  bleed?: string
}) {
  return (
    <div
      className={cn('relative overflow-hidden border-b border-rule bg-paper-2 mb-1', bleed)}
      style={{ aspectRatio: aspect }}
    >
      <Image
        src={image.src}
        alt={image.alt}
        fill
        sizes={sizes}
        className="object-cover"
      />
    </div>
  )
}
