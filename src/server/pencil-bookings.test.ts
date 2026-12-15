import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { rmSync } from 'node:fs'
import path from 'node:path'
import type { PencilBookingInput } from '@/lib/validation'
import type { Hall } from '@/server/halls'
import type { Booking } from '@/server/bookings'

// Mocked before any server module imports, so `createBookingOrder`/
// `createFullPaymentBooking` never make a real Razorpay network call - this
// is the same limitation noted elsewhere this session (no sandbox keys in
// this environment), made moot here by testing the business logic directly.
const refundPaymentMock = vi.fn(async (_paymentId: string, _amount: number | undefined, _reason: string) => ({
  id: 'rfnd_mock',
}))
const { publicKeyIdMock } = vi.hoisted(() => ({
  publicKeyIdMock: vi.fn(() => 'rzp_test_mock'),
}))

vi.mock('@/server/razorpay', () => ({
  razorpayClient: () => ({
    orders: {
      create: async (opts: { amount: number; currency: string; receipt: string; notes: unknown }) => ({
        id: `order_${Math.random().toString(36).slice(2)}`,
        ...opts,
      }),
    },
  }),
  publicKeyId: publicKeyIdMock,
  verifyCheckoutSignature: () => true,
  verifyWebhookSignature: () => true,
  refundPayment: refundPaymentMock,
}))

const TEST_DATA_DIR = path.resolve(import.meta.dirname, '../../.data/test-db')

function freshHall(overrides: Partial<Hall> = {}): Hall {
  const now = new Date().toISOString()
  return {
    id: `hall-${Math.random().toString(36).slice(2)}`,
    slug: 'test-hall',
    name: 'Test Hall',
    capacity: 'Test',
    pricingMode: 'day',
    basePricePerDay: null,
    hourlyTiers: [],
    hallType: 'standard',
    setupDayPrice: null,
    eventDayPrice: null,
    active: true,
    createdAt: now,
    updatedAt: now,
    ...overrides,
  }
}

const exhibitionHall = (): Hall =>
  freshHall({
    id: 'hall-exhibition',
    slug: 'exhibition-centre',
    name: 'Exhibition Centre',
    hallType: 'exhibition',
    setupDayPrice: 10000,
    eventDayPrice: 20000,
  })

const standardDayHall = (): Hall =>
  freshHall({ id: 'hall-open-space', slug: 'open-space', name: 'Open Space', hallType: 'standard', basePricePerDay: 5000 })

const hourlyHall = (): Hall =>
  freshHall({
    id: 'hall-auditorium',
    slug: 'auditorium',
    name: 'Auditorium',
    pricingMode: 'hourly',
    hourlyTiers: [{ label: '4 hours', hours: 4, price: 10000 }],
  })

function makeInput(overrides: Partial<PencilBookingInput> = {}): PencilBookingInput {
  return {
    hallSlug: 'test-hall',
    eventStartDate: '2027-02-10',
    eventEndDate: '2027-02-10',
    paymentChoice: 'full',
    company: { name: 'Test Co', gstin: '', address: '', state: '', pincode: '' },
    contact: { name: 'Test User', email: 'test@example.com', phone: '9876543210' },
    expoType: '',
    event: { name: 'Test Event', description: '' },
    ...overrides,
  } as PencilBookingInput
}

describe('pencil-bookings', () => {
  beforeEach(() => {
    rmSync(TEST_DATA_DIR, { recursive: true, force: true })
    refundPaymentMock.mockClear()
    publicKeyIdMock.mockReset()
    publicKeyIdMock.mockReturnValue('rzp_test_mock')
    vi.resetModules()
  })

  afterEach(() => {
    rmSync(TEST_DATA_DIR, { recursive: true, force: true })
  })

  it('1. pencil on free dates succeeds and holds the slot', async () => {
    const { createPencilBooking } = await import('@/server/pencil-bookings')
    const hall = exhibitionHall()

    const { booking } = await createPencilBooking(
      makeInput({ hallSlug: hall.slug, paymentChoice: 'later', eventStartDate: '2027-02-10', eventEndDate: '2027-02-10' }),
      hall,
    )

    expect(booking.status).toBe('pencil')
    expect(booking.pencilExpiresAt).not.toBeNull()
    expect(booking.blockedStartDate).toBe('2027-02-09')
    expect(booking.blockedEndDate).toBe('2027-02-11')
  })

  it('2. a second pencil on the same dates is blocked by the first', async () => {
    const { createPencilBooking } = await import('@/server/pencil-bookings')
    const { SlotUnavailableError } = await import('@/server/bookings')
    const hall = exhibitionHall()
    const input = makeInput({ hallSlug: hall.slug, paymentChoice: 'later', eventStartDate: '2027-02-10', eventEndDate: '2027-02-10' })

    await createPencilBooking(input, hall)

    await expect(
      createPencilBooking({ ...input, contact: { ...input.contact, email: 'other@example.com' } }, hall),
    ).rejects.toBeInstanceOf(SlotUnavailableError)
  })

  it('3. full payment takes over a pencil, releasing and refunding it', async () => {
    const { createPencilBooking, createFullPaymentBooking, confirmPencilPayment } = await import('@/server/pencil-bookings')
    const hall = exhibitionHall()

    const { booking: pencil } = await createPencilBooking(
      makeInput({ hallSlug: hall.slug, paymentChoice: 'later', eventStartDate: '2027-02-10', eventEndDate: '2027-02-10' }),
      hall,
    )

    const { booking: fullOrder } = await createFullPaymentBooking(
      makeInput({ hallSlug: hall.slug, paymentChoice: 'full', eventStartDate: '2027-02-10', eventEndDate: '2027-02-10' }),
      hall,
    )

    const confirmedBooking = await confirmPencilPayment(fullOrder.id, 'pay_takeover', 'full')
    expect(confirmedBooking?.status).toBe('confirmed')

    const { getBooking } = await import('@/server/bookings')
    const releasedPencil = (await getBooking(pencil.id)) as Booking
    expect(releasedPencil.status).toBe('released')
    expect(releasedPencil.releasedByBookingId).toBe(fullOrder.id)
  })

  it('4. full payment is blocked by an already-confirmed booking', async () => {
    const { createFullPaymentBooking, confirmPencilPayment } = await import('@/server/pencil-bookings')
    const { SlotUnavailableError } = await import('@/server/bookings')
    const hall = standardDayHall()

    const { booking: first } = await createFullPaymentBooking(
      makeInput({ hallSlug: hall.slug, paymentChoice: 'full', eventStartDate: '2027-02-10', eventEndDate: '2027-02-10' }),
      hall,
    )
    await confirmPencilPayment(first.id, 'pay_1', 'full')

    await expect(
      createFullPaymentBooking(
        makeInput({ hallSlug: hall.slug, paymentChoice: 'full', eventStartDate: '2027-02-10', eventEndDate: '2027-02-10' }),
        hall,
      ),
    ).rejects.toBeInstanceOf(SlotUnavailableError)
  })

  it('does not reserve dates when online payment is not configured', async () => {
    const { createFullPaymentBooking } = await import('@/server/pencil-bookings')
    const { findAll } = await import('@/server/store')
    const hall = standardDayHall()
    publicKeyIdMock.mockImplementationOnce(() => {
      throw new Error('Online payments are not configured.')
    })

    await expect(
      createFullPaymentBooking(
        makeInput({ hallSlug: hall.slug, paymentChoice: 'full' }),
        hall,
      ),
    ).rejects.toThrow('Online payments are not configured.')

    expect(await findAll('bookings')).toHaveLength(0)
    expect(await findAll('slots')).toHaveLength(0)
  })

  it('5. a balance payment confirms a pencil', async () => {
    const { createPencilBooking, confirmPencilPayment } = await import('@/server/pencil-bookings')
    const hall = exhibitionHall()

    const { booking: order } = await createPencilBooking(
      makeInput({ hallSlug: hall.slug, paymentChoice: 'part', eventStartDate: '2027-02-10', eventEndDate: '2027-02-10' }),
      hall,
    )
    expect(order.status).toBe('pending-payment')

    const afterDeposit = await confirmPencilPayment(order.id, 'pay_deposit', 'deposit')
    expect(afterDeposit?.status).toBe('pencil')
    expect(afterDeposit?.amountPaid).toBeGreaterThan(0)

    const { update } = await import('@/server/store')
    await update<Booking>('bookings', order.id, {
      pendingPaymentAmount: afterDeposit!.totalAmount - afterDeposit!.amountPaid,
    })

    const afterBalance = await confirmPencilPayment(order.id, 'pay_balance', 'balance')
    expect(afterBalance?.status).toBe('confirmed')
    expect(afterBalance?.amountPaid).toBe(afterBalance?.totalAmount)
  })

  it('6. a payment confirming after its pencil was released is refunded automatically', async () => {
    const { createPencilBooking, createFullPaymentBooking, confirmPencilPayment } = await import('@/server/pencil-bookings')
    const hall = exhibitionHall()

    const { booking: pencilOrder } = await createPencilBooking(
      makeInput({ hallSlug: hall.slug, paymentChoice: 'part', eventStartDate: '2027-02-10', eventEndDate: '2027-02-10' }),
      hall,
    )
    await confirmPencilPayment(pencilOrder.id, 'pay_deposit', 'deposit')

    const { booking: fullOrder } = await createFullPaymentBooking(
      makeInput({ hallSlug: hall.slug, paymentChoice: 'full', eventStartDate: '2027-02-10', eventEndDate: '2027-02-10' }),
      hall,
    )
    await confirmPencilPayment(fullOrder.id, 'pay_takeover', 'full')

    refundPaymentMock.mockClear()
    const late = await confirmPencilPayment(pencilOrder.id, 'pay_late_balance', 'balance')
    expect(late).toBeUndefined()
    expect(refundPaymentMock).toHaveBeenCalledWith('pay_late_balance', undefined, expect.any(String))
  })

  it('7. an expired pencil is released by the cron and refunded', async () => {
    const { createPencilBooking, confirmPencilPayment, releaseExpiredPencils } = await import('@/server/pencil-bookings')
    const { update, findAll } = await import('@/server/store')
    const hall = exhibitionHall()

    const { booking } = await createPencilBooking(
      makeInput({ hallSlug: hall.slug, paymentChoice: 'part', eventStartDate: '2027-02-10', eventEndDate: '2027-02-10' }),
      hall,
    )
    await confirmPencilPayment(booking.id, 'pay_deposit', 'deposit')

    await update<Booking>('bookings', booking.id, { pencilExpiresAt: new Date(Date.now() - 1000).toISOString() })

    refundPaymentMock.mockClear()
    const result = await releaseExpiredPencils()
    expect(result.pencilsExpired).toBe(1)
    expect(refundPaymentMock).toHaveBeenCalled()

    const { getBooking } = await import('@/server/bookings')
    const expired = await getBooking(booking.id)
    expect(expired?.status).toBe('expired')

    type SlotLike = { hallId: string; date: string; status: string }
    const slots = await findAll<SlotLike & { id: string; createdAt: string; updatedAt: string }>('slots')
    const daySlot = slots.find((s) => s.hallId === hall.id && s.date === '2027-02-10')
    expect(daySlot?.status).toBe('available')
  })

  it('8. an exhibition hall booking blocks the day before and after', async () => {
    const { createPencilBooking } = await import('@/server/pencil-bookings')
    const hall = exhibitionHall()

    const { booking } = await createPencilBooking(
      makeInput({ hallSlug: hall.slug, paymentChoice: 'later', eventStartDate: '2027-03-10', eventEndDate: '2027-03-12' }),
      hall,
    )

    expect(booking.eventStartDate).toBe('2027-03-10')
    expect(booking.eventEndDate).toBe('2027-03-12')
    expect(booking.blockedStartDate).toBe('2027-03-09')
    expect(booking.blockedEndDate).toBe('2027-03-13')
    // Event rate (3 days) + setup-day rate charged for both the pre- and post-day.
    expect(booking.subtotal).toBe(20000 * 3 + 10000 * 2)
  })

  it('9. a non-exhibition hall booking does NOT block extra days', async () => {
    // Pencil booking is exhibition-only (see the dedicated restriction tests
    // below), so this now goes through the full-payment path - still the
    // same `blockedRangeFor` the pencil flow uses, so the no-padding
    // assertion is unchanged.
    const { createFullPaymentBooking } = await import('@/server/pencil-bookings')
    const hall = standardDayHall()

    const { booking } = await createFullPaymentBooking(
      makeInput({ hallSlug: hall.slug, paymentChoice: 'full', eventStartDate: '2027-03-10', eventEndDate: '2027-03-12' }),
      hall,
    )

    expect(booking.blockedStartDate).toBe(booking.eventStartDate)
    expect(booking.blockedEndDate).toBe(booking.eventEndDate)
    expect(booking.subtotal).toBe(5000 * 3)
  })

  it('11. pencil booking succeeds for a non-exhibition day-priced hall', async () => {
    const { createPencilBooking } = await import('@/server/pencil-bookings')
    const hall = standardDayHall()

    const { booking } = await createPencilBooking(
      makeInput({ hallSlug: hall.slug, paymentChoice: 'later', eventStartDate: '2027-03-10', eventEndDate: '2027-03-12' }),
      hall,
    )

    expect(booking.status).toBe('pencil')
    expect(booking.blockedStartDate).toBe(booking.eventStartDate)
    expect(booking.blockedEndDate).toBe(booking.eventEndDate)
  })

  it('12. pencil booking succeeds for an hourly hall', async () => {
    const { createPencilBooking } = await import('@/server/pencil-bookings')
    const hall = hourlyHall()

    const { booking } = await createPencilBooking(
      makeInput({
        hallSlug: hall.slug,
        paymentChoice: 'part',
        eventStartDate: '2027-02-15',
        eventEndDate: '2027-02-15',
        tierHours: 4,
        startTime: '10:00',
      }),
      hall,
    )

    expect(booking.status).toBe('pending-payment')
  })

  it("10. a booking overlapping only an exhibition hall's pre/post day is blocked", async () => {
    const { createPencilBooking } = await import('@/server/pencil-bookings')
    const { SlotUnavailableError } = await import('@/server/bookings')
    const hall = exhibitionHall()

    // Blocks 2027-04-09 to 2027-04-13 (event 10–12, pre 9, post 13).
    await createPencilBooking(
      makeInput({ hallSlug: hall.slug, paymentChoice: 'later', eventStartDate: '2027-04-10', eventEndDate: '2027-04-12' }),
      hall,
    )

    // A second exhibition booking starting on the first's post (teardown)
    // day would itself block 2027-04-12 to 2027-04-14 - overlapping only on
    // the shared post/pre day (04-13), not on any event day.
    await expect(
      createPencilBooking(
        makeInput({
          hallSlug: hall.slug,
          paymentChoice: 'later',
          eventStartDate: '2027-04-13',
          eventEndDate: '2027-04-14',
          contact: { name: 'Other', email: 'other@example.com', phone: '9876543211' },
        }),
        hall,
      ),
    ).rejects.toBeInstanceOf(SlotUnavailableError)
  })

  it('13. checkRangeAvailability labels a pre-preparation-day conflict as such', async () => {
    const { createFullPaymentBooking, checkRangeAvailability } = await import('@/server/pencil-bookings')
    const hall = exhibitionHall()

    // Blocks 2027-06-09 to 2027-06-13 (event 10–12, pre 9, post 13) with a
    // genuinely booked (full-payment) reservation, not a pencil - a pencil
    // hold is reported as 'pencilled', not 'booked', which this test isn't
    // about.
    await createFullPaymentBooking(
      makeInput({ hallSlug: hall.slug, paymentChoice: 'full', eventStartDate: '2027-06-10', eventEndDate: '2027-06-12' }),
      hall,
    )

    // A second range whose own preparation day (06-09) lands on the first
    // booking's event day - the conflict is specifically the second
    // booking's *preparation* day, even though what it collides with is an
    // exhibition day on the other booking.
    const result = await checkRangeAvailability(hall, '2027-06-10', '2027-06-11')
    expect(result.status).toBe('booked')
    expect(result.conflicts).toEqual(
      expect.arrayContaining([expect.objectContaining({ date: '2027-06-09', role: 'preparation' })]),
    )
  })

  it('hourly halls keep their existing single-date tier pricing', async () => {
    // Hourly halls are never exhibition-type, so pencil booking is no longer
    // available to them - this now exercises the full-payment path instead,
    // which still shares the same tier-pricing resolution.
    const { createFullPaymentBooking } = await import('@/server/pencil-bookings')
    const hall = hourlyHall()

    const { booking } = await createFullPaymentBooking(
      makeInput({
        hallSlug: hall.slug,
        paymentChoice: 'full',
        eventStartDate: '2027-02-15',
        eventEndDate: '2027-02-15',
        tierHours: 4,
        startTime: '10:00',
      }),
      hall,
    )

    expect(booking.subtotal).toBe(10000)
    expect(booking.blockedStartDate).toBe(booking.blockedEndDate)
  })
})
