import Link from 'next/link'
import { getStaffSession } from '@/server/auth'
import { can } from '@/server/roles'
import { logoutAction } from './actions'

/**
 * The staff console shell. Deliberately outside the `(site)` route group —
 * no public Header/Footer/LocalBusiness schema, an internal tool rather than
 * a page of the marketing site. Chrome only renders once a session exists;
 * /staff/login (and any page a signed-out visit lands on) renders its
 * children alone.
 */
export default async function StaffLayout({ children }: { children: React.ReactNode }) {
  const user = await getStaffSession()

  return (
    <>
      {user && (
        <header className="border-b border-rule bg-white">
          <div className="max-w-[1100px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <nav className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[14px]">
              <Link href="/staff/enquiries" className="font-semibold text-brand-800 no-underline">
                Auto Cluster · Staff
              </Link>
              <Link href="/staff/enquiries" className="text-ink-700 no-underline hover:text-brand-600">
                Enquiries
              </Link>
              {can(user, 'halls:manage-availability') && (
                <Link href="/staff/halls" className="text-ink-700 no-underline hover:text-brand-600">
                  Halls
                </Link>
              )}
              {can(user, 'routing-map:view') && (
                <Link
                  href="/staff/settings/routing"
                  className="text-ink-700 no-underline hover:text-brand-600"
                >
                  Routing
                </Link>
              )}
              {can(user, 'openings:manage') && (
                <Link href="/staff/openings" className="text-ink-700 no-underline hover:text-brand-600">
                  Openings
                </Link>
              )}
              {can(user, 'audit-log:view') && (
                <Link href="/staff/audit-log" className="text-ink-700 no-underline hover:text-brand-600">
                  Audit log
                </Link>
              )}
            </nav>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] text-ink-500">
              <span>
                {user.name} · <span className="font-mono uppercase">{user.role}</span>
              </span>
              <form action={logoutAction}>
                <button type="submit" className="text-brand-800 underline underline-offset-2">
                  Sign out
                </button>
              </form>
            </div>
          </div>
        </header>
      )}
      <main className="max-w-[1100px] mx-auto px-4 sm:px-6 py-10">{children}</main>
    </>
  )
}
