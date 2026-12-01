import { NextResponse } from 'next/server'
import { releaseExpiredPencils } from '@/server/pencil-bookings'
import { requireCronSecret } from '@/server/cron-auth'

/**
 * GET /api/cron/pencil-expiry — every 15 minutes (see vercel.json). Expires
 * settled pencils past their deadline (refunding anything paid) and
 * releases abandoned deposit/balance/full payment attempts. Same
 * requireCronSecret guard as /api/cron/hall-booking-holds.
 */
export async function GET(request: Request) {
  const denied = requireCronSecret(request)
  if (denied) return denied

  const result = await releaseExpiredPencils()
  return NextResponse.json(result)
}
