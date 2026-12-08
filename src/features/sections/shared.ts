export const BLOCKS = [
  'All blocks',
  'Banapur',
  'Chilika',
  'Tangi',
  'Balugaon',
] as const

export const PROGRAMMES = [
  'All programmes',
  'Yoga',
  'Tuition',
  'SRC',
] as const

export function includesQuery(
  query: string,
  ...fields: Array<string | number | undefined>
): boolean {
  const q = query.trim().toLowerCase()
  if (!q) return true
  return fields.some((field) => String(field ?? '').toLowerCase().includes(q))
}

export function paginate<T>(items: T[], page: number, pageSize: number) {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize))
  const safePage = Math.min(Math.max(page, 1), totalPages)
  const start = (safePage - 1) * pageSize
  return {
    page: safePage,
    totalPages,
    total: items.length,
    rows: items.slice(start, start + pageSize),
  }
}
