/**
 * "Dr. Vijay Suryawanshi (IAS)" → "VS" — for a placeholder photo tile when no
 * portrait exists. Shared by the board-of-directors and who's-who pages.
 */
export function initials(name: string): string {
  return stripHonorific(name)
    .split(/\s+/)
    .filter((w) => /^[A-Z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
}

/** "Mr. Shrikrishna Gadgil" → "Shrikrishna Gadgil" — for display contexts (the who's-who directory) that read better as name-first, with the honorific dropped rather than just de-emphasised. */
export function stripHonorific(name: string): string {
  return name.replace(/^(Dr\.|Mr\.|Mrs\.|Ms\.|Prof\.)\s*/, '')
}
