import { NextResponse } from 'next/server'
import { releaseExpiredHolds } from '@/server/bookings'
import { requireCronSecret } from '@/server/cron-auth'

/**
 * GET /api/cron/hall-booking-holds - same external-scheduler shape as
 * /api/cron/enquiry-nudges. Releases any date held for checkout that was
 * never paid for within its hold window, so it goes back to "available"
 * instead of staying stuck.
 */
export async function GET(request: Request) {
  const denied = requireCronSecret(request)
  if (denied) return denied

  const released = await releaseExpiredHolds()
  return NextResponse.json({ released })
}
