'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { getStaffSession } from '@/server/auth'
import { can } from '@/server/roles'
import { getHall, updateHallPrice, updateHallTierPrice } from '@/server/halls'
import { setDayBlocked, setDayPriceOverride } from '@/server/slots'

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

export async function toggleDayBlockedAction(formData: FormData) {
  const actor = await getStaffSession()
  if (!actor || !can(actor, 'halls:manage-availability')) redirect('/staff')

  const hallId = String(formData.get('hallId') ?? '')
  const date = String(formData.get('date') ?? '')
  const blocked = String(formData.get('blocked') ?? '') === 'true'
  if (!DATE_RE.test(date)) return

  const hall = await getHall(hallId)
  if (!hall) return

  await setDayBlocked(hall, date, blocked, actor)
  revalidatePath(`/staff/halls/${hall.slug}`)
}

export async function setDayPriceAction(formData: FormData) {
  const actor = await getStaffSession()
  if (!actor || !can(actor, 'halls:manage-availability')) redirect('/staff')

  const hallId = String(formData.get('hallId') ?? '')
  const date = String(formData.get('date') ?? '')
  const raw = String(formData.get('price') ?? '').trim()
  if (!DATE_RE.test(date)) return

  const hall = await getHall(hallId)
  if (!hall) return

  const price = raw === '' ? null : Number(raw)
  if (price !== null && (!Number.isFinite(price) || price < 0)) return

  await setDayPriceOverride(hall, date, price, actor)
  revalidatePath(`/staff/halls/${hall.slug}`)
}

export async function setBasePriceAction(formData: FormData) {
  const actor = await getStaffSession()
  if (!actor || !can(actor, 'halls:manage-availability')) redirect('/staff')

  const hallId = String(formData.get('hallId') ?? '')
  const raw = String(formData.get('basePricePerDay') ?? '').trim()
  const price = Number(raw)
  if (!Number.isFinite(price) || price < 0) return

  const hall = await getHall(hallId)
  if (!hall) return

  await updateHallPrice(hall.id, price, actor)
  revalidatePath(`/staff/halls/${hall.slug}`)
  revalidatePath('/staff/halls')
}

export async function setHourlyTierPriceAction(formData: FormData) {
  const actor = await getStaffSession()
  if (!actor || !can(actor, 'halls:manage-availability')) redirect('/staff')

  const hallId = String(formData.get('hallId') ?? '')
  const tierIndex = Number(formData.get('tierIndex') ?? -1)
  const raw = String(formData.get('price') ?? '').trim()
  const price = Number(raw)
  if (!Number.isFinite(price) || price < 0 || !Number.isInteger(tierIndex) || tierIndex < 0) return

  const hall = await getHall(hallId)
  if (!hall) return

  await updateHallTierPrice(hall.id, tierIndex, price, actor)
  revalidatePath(`/staff/halls/${hall.slug}`)
}
