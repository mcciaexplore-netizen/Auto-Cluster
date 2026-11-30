import { NextResponse } from 'next/server'

/**
 * Shared auth check for /api/cron/* routes. Fails closed in production: an
 * unset CRON_SECRET there means the route refuses every request (500), not
 * that it skips the check. `.env.example` tells local dev to leave the
 * secret unset for convenience — that's still honoured outside production,
 * where an unset secret allows the request through unchecked.
 *
 * Returns a response to send back if the request is rejected, or null if
 * the caller should proceed.
 */
export function requireCronSecret(request: Request): NextResponse | null {
  const secret = process.env.CRON_SECRET

  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      return NextResponse.json(
        { message: 'CRON_SECRET is not configured — refusing to run unauthenticated in production.' },
        { status: 500 },
      )
    }
    return null
  }

  const header = request.headers.get('authorization')
  if (header !== `Bearer ${secret}`) {
    return NextResponse.json({ message: 'Unauthorized.' }, { status: 401 })
  }

  return null
}
