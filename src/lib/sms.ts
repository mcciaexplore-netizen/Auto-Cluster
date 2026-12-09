/**
 * SMS delivery - not wired to a real provider yet. No SMS capability exists
 * anywhere else in this codebase (confirmed: no Twilio/MSG91/etc. credentials
 * or integration). This mirrors `deliver()` in src/lib/email.ts's "log
 * instead of send if not configured" shape, so pencil-booking notification
 * call sites can call `sendSms()` today and it becomes real the moment an
 * `SMS_PROVIDER_API_KEY` (or similar) is wired up here - no call site needs
 * to change.
 */
export async function sendSms(to: string, body: string): Promise<void> {
  const apiKey = process.env.SMS_PROVIDER_API_KEY

  if (!apiKey) {
    console.log('[sms] No SMS provider configured - logging instead of sending.', { to, body })
    return
  }

  // No provider chosen yet - once one is, its send call goes here.
  console.log('[sms] SMS_PROVIDER_API_KEY is set but no provider integration exists yet.', { to, body })
}
