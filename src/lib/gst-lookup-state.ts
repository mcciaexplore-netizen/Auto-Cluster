/**
 * What the GSTIN autofill tells the customer. The lookup route answers 404 when
 * the provider has no such GSTIN, 503 when no provider is configured, and other
 * codes when the provider failed, so each case gets its own honest message
 * instead of all of them reading "could not find".
 */
export type GstLookupState = 'idle' | 'loading' | 'found' | 'not-found' | 'unavailable' | 'error'

/** The state to show for a failed lookup response (null when the request itself failed). */
export function gstLookupFailureState(status: number | null): GstLookupState {
  if (status === 404) return 'not-found'
  if (status === 503) return 'unavailable'
  return 'error'
}

/** Messages for the failure states; the others have none. */
export const GST_LOOKUP_MESSAGES: Partial<Record<GstLookupState, string>> = {
  'not-found': 'Could not find that GSTIN. Fill details in manually.',
  unavailable: "Automatic fill isn't available right now. Please enter the details manually.",
  error: "Couldn't verify right now. Please enter the details manually.",
}
