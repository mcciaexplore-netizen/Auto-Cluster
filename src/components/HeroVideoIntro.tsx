'use client'

import { useEffect, useState } from 'react'

/**
 * Plays the promotional video full-screen, once, over the whole viewport,
 * then swaps to the real hero underneath (text + the looping background
 * video in page.tsx — a separate `<video>` instance, unrelated to this one).
 *
 * Only one of the two is ever mounted at a time, not layered/hidden, so the
 * intro clip and the background loop never decode simultaneously.
 *
 * `fixed inset-0` takes over the full hero area regardless of scroll
 * position; the sticky header (z-50) still renders above it, so its
 * `html.hero-intro` class (toggled below) switches it to a translucent,
 * blurred glass look instead of its normal opaque white while the intro
 * plays, rather than the video stopping short at the header's bottom edge.
 *
 * The 20s fallback timer exists because `onEnded` can simply never fire —
 * autoplay blocked by the browser, the file failing to load, a metadata
 * read error — and without it a visitor in any of those cases would be
 * stuck looking at a frozen/black box with no way to reach the actual site.
 */
export function HeroVideoIntro({ children }: { children: React.ReactNode }) {
  const [showIntro, setShowIntro] = useState(true)

  useEffect(() => {
    if (!showIntro) return
    const fallback = setTimeout(() => setShowIntro(false), 20000)
    return () => clearTimeout(fallback)
  }, [showIntro])

  useEffect(() => {
    document.documentElement.classList.toggle('hero-intro', showIntro)
    return () => document.documentElement.classList.remove('hero-intro')
  }, [showIntro])

  if (!showIntro) return <>{children}</>

  return (
    <div className="fixed inset-0 z-40 bg-black">
      <video
        src="/videos/hero.mp4"
        autoPlay
        muted
        playsInline
        onEnded={() => setShowIntro(false)}
        onError={() => setShowIntro(false)}
        className="absolute inset-0 w-full h-full object-cover"
      />
    </div>
  )
}
