import { createHmac, timingSafeEqual } from 'node:crypto'
import Razorpay from 'razorpay'

/**
 * Thin wrapper around the official Razorpay Node SDK — one place that reads
 * the two key env vars, so every route that needs a client gets the same
 * "not configured" error instead of each one checking `process.env` itself.
 */

let client: Razorpay | null = null

export class RazorpayNotConfiguredError extends Error {
  constructor() {
    super('Online payments are not configured.')
    this.name = 'RazorpayNotConfiguredError'
  }
}

function keys(): { keyId: string; keySecret: string } {
  const keyId = process.env.RAZORPAY_KEY_ID
  const keySecret = process.env.RAZORPAY_KEY_SECRET
  if (!keyId || !keySecret) {
    throw new RazorpayNotConfiguredError()
  }
  return { keyId, keySecret }
}

export function razorpayClient(): Razorpay {
  if (!client) {
    const { keyId, keySecret } = keys()
    client = new Razorpay({ key_id: keyId, key_secret: keySecret })
  }
  return client
}

export function publicKeyId(): string {
  return keys().keyId
}

/** Verifies the `razorpay_signature` Razorpay Checkout hands back after a successful payment. */
export function verifyCheckoutSignature(params: {
  orderId: string
  paymentId: string
  signature: string
}): boolean {
  const { keySecret } = keys()
  const expected = createHmac('sha256', keySecret)
    .update(`${params.orderId}|${params.paymentId}`)
    .digest('hex')
  const a = Buffer.from(expected)
  const b = Buffer.from(params.signature)
  return a.length === b.length && timingSafeEqual(a, b)
}

/** Verifies the `X-Razorpay-Signature` header on an incoming webhook. */
export function verifyWebhookSignature(rawBody: string, signature: string): boolean {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET
  if (!secret) throw new Error('RAZORPAY_WEBHOOK_SECRET is not set.')
  const expected = createHmac('sha256', secret).update(rawBody).digest('hex')
  const a = Buffer.from(expected)
  const b = Buffer.from(signature)
  return a.length === b.length && timingSafeEqual(a, b)
}

/**
 * Refunds one payment — used when a pencil booking is released by someone
 * else's full payment (src/server/pencil-bookings.ts). `amount` is rupees,
 * not paise; omit it for a full refund of that payment.
 */
export async function refundPayment(
  razorpayPaymentId: string,
  amount: number | undefined,
  reason: string,
): Promise<{ id: string }> {
  const refund = await razorpayClient().payments.refund(razorpayPaymentId, {
    ...(amount !== undefined ? { amount: Math.round(amount * 100) } : {}),
    speed: 'normal',
    notes: { reason },
  })
  return { id: refund.id }
}
