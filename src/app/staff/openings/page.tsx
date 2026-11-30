import { requireStaff } from '@/server/auth'
import { listOpenings } from '@/server/openings'
import { createOpeningAction, toggleOpeningAction, updateOpeningAction } from '../actions'

export const metadata = { title: 'Job openings — Staff', robots: { index: false, follow: false } }

const inputCls =
  'min-h-10 px-3 rounded-md border border-rule-strong text-[13.5px] w-full'

/**
 * Editable source for /careers' "Current openings" section — one form per
 * role, same one-form-per-row pattern as /staff/settings/routing, plus a
 * blank form at the top to add a new one. Closing a role sets `active:
 * false` (server/openings.ts) rather than deleting it, so it still shows
 * here for reopening later.
 */
export default async function StaffOpeningsPage() {
  const user = await requireStaff('openings:manage')
  const openings = await listOpenings()

  return (
    <div className="flex flex-col gap-8 max-w-[720px]">
      <div>
        <h1 className="text-[24px] font-display font-semibold m-0">Job openings</h1>
        <p className="mt-1 text-[14px] text-ink-500">
          What shows on /careers' "Current openings" section. Closing a role hides it from the
          public page without deleting its record.
        </p>
      </div>

      <div className="border border-rule rounded-md bg-white p-5">
        <h2 className="text-[15px] font-semibold m-0">Add an opening</h2>
        <form action={createOpeningAction} className="mt-4 flex flex-col gap-3">
          <input name="title" placeholder="Role title" required className={inputCls} />
          <div className="grid gap-3 sm:grid-cols-2">
            <input name="qualification" placeholder="Qualification" className={inputCls} />
            <input name="experience" placeholder="Experience" className={inputCls} />
          </div>
          <div className="grid gap-3 sm:grid-cols-[1fr_140px]">
            <textarea name="summary" placeholder="Summary" rows={2} className={inputCls} />
            <input
              name="vacancies"
              type="number"
              min={1}
              placeholder="Vacancies (optional)"
              className={inputCls}
            />
          </div>
          <button
            type="submit"
            className="self-start min-h-10 px-4 rounded-full border border-rule-strong text-[13px] font-semibold"
          >
            Add opening
          </button>
        </form>
      </div>

      <div className="flex flex-col gap-4">
        {openings.map((o) => (
          <div key={o.id} className="border border-rule rounded-md bg-white p-5">
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-[11px] uppercase text-ink-400">
                {o.active ? 'Active' : 'Closed'}
              </span>
              <form action={toggleOpeningAction}>
                <input type="hidden" name="id" value={o.id} />
                <input type="hidden" name="active" value={(!o.active).toString()} />
                <button
                  type="submit"
                  className="text-[12.5px] font-semibold text-brand-800 underline underline-offset-2"
                >
                  {o.active ? 'Close this role' : 'Reopen this role'}
                </button>
              </form>
            </div>

            <form action={updateOpeningAction} className="mt-3 flex flex-col gap-3">
              <input type="hidden" name="id" value={o.id} />
              <input name="title" defaultValue={o.title} required className={inputCls} />
              <div className="grid gap-3 sm:grid-cols-2">
                <input name="qualification" defaultValue={o.qualification} className={inputCls} />
                <input name="experience" defaultValue={o.experience} className={inputCls} />
              </div>
              <div className="grid gap-3 sm:grid-cols-[1fr_140px]">
                <textarea name="summary" defaultValue={o.summary} rows={2} className={inputCls} />
                <input
                  name="vacancies"
                  type="number"
                  min={1}
                  defaultValue={o.vacancies ?? ''}
                  className={inputCls}
                />
              </div>
              <button
                type="submit"
                className="self-start min-h-10 px-4 rounded-full border border-rule-strong text-[13px] font-semibold"
              >
                Save
              </button>
            </form>
          </div>
        ))}
      </div>

      <p className="text-[12.5px] text-ink-400">Signed in as {user.email}.</p>
    </div>
  )
}
