'use client'

import { useState } from 'react'
import Script from 'next/script'
import { Button } from '@/components/ui/Button'
import { formatRupees } from '@/content/rates'

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => { open: () => void }
  }
}

/** The "manage booking" page's Pay Balance action — opens a Razorpay order for the remaining amount on an active pencil. */
export function PayBalanceButton({ bookingId, balance }: { bookingId: string; balance: number }) {
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [paid, setPaid] = useState(false)

  async function handlePay() {
    setSubmitting(true)
    setError('')
    try {
      const orderRes = await fetch('/api/hall-booking/pencil-balance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingId }),
      })
      const order = await orderRes.json()
      if (!orderRes.ok) {
        setError(order.message || 'Could not start this payment.')
        setSubmitting(false)
        return
      }

      const razorpay = new window.Razorpay({
        key: order.keyId,
        amount: order.amount * 100,
        currency: 'INR',
        name: 'Auto Cluster Development and Research Institute',
        description: `Balance payment — ${order.referenceCode}`,
        order_id: order.razorpayOrderId,
        handler: async (response: {
          razorpay_order_id: string
          razorpay_payment_id: string
          razorpay_signature: string
        }) => {
          const verifyRes = await fetch('/api/hall-booking/pencil-verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ bookingId: order.bookingId, purpose: 'balance', ...response }),
          })
          if (verifyRes.ok) {
            setPaid(true)
          } else {
            const verify = await verifyRes.json()
            setError(verify.message || 'Payment went through but we could not confirm it — call us with your payment reference.')
          }
          setSubmitting(false)
        },
        modal: { ondismiss: () => setSubmitting(false) },
      })
      razorpay.open()
    } catch {
      setError('Something went wrong starting the payment. Try again.')
      setSubmitting(false)
    }
  }

  if (paid) {
    return <p className="text-success text-[13.5px]">Balance paid — this booking is now confirmed.</p>
  }

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      <Button type="button" onClick={handlePay} loading={submitting}>
        Pay {formatRupees(balance)} balance
      </Button>
      {error && <p className="mt-2 text-error text-[13px]">{error}</p>}
    </>
  )
}
