/**
 * Brute-force protection for staff login. Nothing stopped unlimited password
 * guesses before this - scrypt's cost was the only friction. Locks by email
 * (stops a targeted attack on one account) and separately by IP (slows a
 * single attacker spraying guesses across many accounts).
 *
 * In-memory, same caveat as the other per-IP limiters in this codebase
 * (src/app/api/enquiry, hall-booking/order): resets on a cold start/new
 * instance. Acceptable here for the same reason - it raises the cost of an
 * attack without needing a persistent store.
 */

const WINDOW_MS = 15 * 60 * 1000
const LOCKOUT_MS = 15 * 60 * 1000
const MAX_ATTEMPTS_PER_EMAIL = 5
const MAX_ATTEMPTS_PER_IP = 20

interface Attempts {
  count: number
  windowEndsAt: number
  lockedUntil: number | null
}

const byEmail = new Map<string, Attempts>()
const byIp = new Map<string, Attempts>()

function check(store: Map<string, Attempts>, key: string, max: number): number | null {
  const now = Date.now()
  const entry = store.get(key)
  if (entry?.lockedUntil && now < entry.lockedUntil) return entry.lockedUntil - now
  if (!entry || now > entry.windowEndsAt) return null
  return entry.count >= max ? entry.windowEndsAt - now : null
}

/** Returns milliseconds until retry is allowed, or null if the request may proceed. */
export function checkLoginRateLimit(email: string, ip: string): number | null {
  const emailWait = check(byEmail, email, MAX_ATTEMPTS_PER_EMAIL)
  const ipWait = check(byIp, ip, MAX_ATTEMPTS_PER_IP)
  if (emailWait === null && ipWait === null) return null
  return Math.max(emailWait ?? 0, ipWait ?? 0)
}

function recordFailure(store: Map<string, Attempts>, key: string, max: number): void {
  const now = Date.now()
  const entry = store.get(key)
  if (!entry || now > entry.windowEndsAt) {
    store.set(key, { count: 1, windowEndsAt: now + WINDOW_MS, lockedUntil: null })
    return
  }
  const count = entry.count + 1
  const lockedUntil = count >= max ? now + LOCKOUT_MS : entry.lockedUntil
  store.set(key, { count, windowEndsAt: entry.windowEndsAt, lockedUntil })
}

export function recordFailedLogin(email: string, ip: string): void {
  recordFailure(byEmail, email, MAX_ATTEMPTS_PER_EMAIL)
  recordFailure(byIp, ip, MAX_ATTEMPTS_PER_IP)
}

export function clearLoginAttempts(email: string, ip: string): void {
  byEmail.delete(email)
  byIp.delete(ip)
}
