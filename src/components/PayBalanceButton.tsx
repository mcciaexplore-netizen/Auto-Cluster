'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Script from 'next/script'
import { Button } from '@/components/ui/Button'
import { formatRupees } from '@/content/rates'

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => { open: () => void }
  }
}

/**
 * The "manage booking" page's pay button: opens a Razorpay order (through the
 * ERP) for what's due. Approved bookings may pay an advance of at least the
 * minimum shown instead of everything.
 */
export function PayBalanceButton({ referenceCode, due, minimum }: { referenceCode: string; due: number; minimum?: number }) {
  const router = useRouter()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [paid, setPaid] = useState(false)
  const [amount, setAmount] = useState<number>(due)
  const canChoose = minimum !== undefined && minimum < due

  const finished = () => {
    setPaid(true)
    setSubmitting(false)
    router.refresh()
  }

  async function handlePay() {
    if (canChoose && (amount < minimum! || amount > due)) {
      setError(`Pay between ${formatRupees(minimum!)} and ${formatRupees(due)}.`)
      return
    }
    setSubmitting(true)
    setError('')
    try {
      const orderRes = await fetch('/api/hall-booking/pencil-balance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ referenceCode, ...(canChoose && amount !== due ? { amount } : {}) }),
      })
      const order = await orderRes.json()
      if (!orderRes.ok) {
        setError(order.message || 'Could not start this payment.')
        setSubmitting(false)
        return
      }

      if (order.simulated) {
        if (!window.confirm(`Test copy: no real money is taken.\n\nPretend to pay ${formatRupees(order.amount)} now?`)) {
          setSubmitting(false)
          return
        }
        const simRes = await fetch('/api/hall-booking/simulate-payment', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ referenceCode, orderId: order.razorpayOrderId }),
        })
        if (simRes.ok) return finished()
        const sim = await simRes.json()
        setError(sim.message || 'The test payment did not go through.')
        setSubmitting(false)
        return
      }

      const razorpay = new window.Razorpay({
        key: order.keyId,
        amount: Math.round(order.amount * 100),
        currency: 'INR',
        name: 'Auto Cluster Development and Research Institute',
        description: `Booking payment: ${referenceCode}`,
        order_id: order.razorpayOrderId,
        handler: async (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
          const verifyRes = await fetch('/api/hall-booking/pencil-verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ referenceCode, ...response }),
          })
          if (verifyRes.ok) return finished()
          const verify = await verifyRes.json()
          setError(verify.message || 'Payment went through but we could not confirm it. Call us with your payment reference.')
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
    return <p className="text-success text-[14.5px]">Payment received, thank you. This page now shows the updated booking.</p>
  }

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      {canChoose && (
        <label className="mb-3 flex flex-col gap-1 text-[14px] text-ink-700">
          Amount to pay now (at least {formatRupees(minimum!)})
          <input
            type="number"
            min={minimum}
            max={due}
            step={1}
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
            className="w-48 rounded-md border border-rule px-3 py-2 tabular-nums"
          />
        </label>
      )}
      <Button type="button" onClick={handlePay} loading={submitting}>
        Pay {formatRupees(canChoose ? amount || 0 : due)}{canChoose && (amount || 0) < due ? '' : ' Balance'}
      </Button>
      {error && <p className="mt-2 text-error text-[14px]">{error}</p>}
    </>
  )
}
