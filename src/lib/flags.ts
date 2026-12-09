/**
 * Build-time notes.
 *
 * During the rebuild it is useful for ACDRI and the team to see, in the page
 * itself, which content is still blocked and on what. None of it belongs on
 * the live site - it is internal project commentary, not visitor copy.
 *
 * Off in production, full stop - no override. This used to have a
 * `NEXT_PUBLIC_SHOW_BUILD_NOTES=true` escape hatch "so a staging review
 * can show the notes", but that same env var, set once in the deployment
 * platform and left there, is indistinguishable from a bug: the notes
 * started appearing on the real production deployment with no code
 * change at all. A one-way `=== 'false'` override (for turning them off
 * early in dev, never for turning them on in prod) is the only knob left.
 */
export const showBuildNotes =
  process.env.NODE_ENV !== 'production' && process.env.NEXT_PUBLIC_SHOW_BUILD_NOTES !== 'false'
