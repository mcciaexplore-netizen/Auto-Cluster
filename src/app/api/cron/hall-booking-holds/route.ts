import { NextResponse } from 'next/server'
import { releaseExpiredHolds } from '@/server/bookings'

/**
 * GET /api/cron/hall-booking-holds — same external-scheduler shape as
 * /api/cron/enquiry-nudges. Releases any date held for checkout that was
 * never paid for within its hold window, so it goes back to "available"
 * instead of staying stuck.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET
  if (secret) {
    const header = request.headers.get('authorization')
    if (header !== `Bearer ${secret}`) {
      return NextResponse.json({ message: 'Unauthorized.' }, { status: 401 })
    }
  }

  const released = await releaseExpiredHolds()
  return NextResponse.json({ released })
}
