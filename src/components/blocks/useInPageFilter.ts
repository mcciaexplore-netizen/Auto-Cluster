'use client'

import { useMemo, useState } from 'react'

export interface FilterGroup<T> {
  key: string
  title: string
  items: T[]
}

/**
 * The plain substring, match-all-tokens filtering logic behind the Rate Card
 * and NABL Scope search boxes - the same approach `ServicesSearch.tsx` uses
 * for its autocomplete, factored out as a hook so each page's own client
 * component can render its own markup around it. A render-prop component
 * can't do this job here: these pages are Server Components, and a function
 * (a `renderGroup`/`getSearchText` callback) can't cross the server→client
 * boundary as a prop - only plain data can, so each caller owns its render.
 */
export function useInPageFilter<T>(groups: FilterGroup<T>[], getSearchText: (item: T) => string) {
  const [query, setQuery] = useState('')

  const tokens = useMemo(
    () => query.trim().toLowerCase().split(/\s+/).filter(Boolean),
    [query],
  )

  const filtered = useMemo(() => {
    if (tokens.length === 0) return groups.map((group) => ({ group, items: group.items }))
    return groups
      .map((group) => ({
        group,
        items: group.items.filter((item) => {
          const haystack = getSearchText(item).toLowerCase()
          return tokens.every((t) => haystack.includes(t))
        }),
      }))
      .filter(({ items }) => items.length > 0)
  }, [groups, tokens, getSearchText])

  return { query, setQuery, tokens, filtered, isFiltering: tokens.length > 0 }
}
