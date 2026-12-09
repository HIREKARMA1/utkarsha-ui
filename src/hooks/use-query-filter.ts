import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

/**
 * Keep a select/filter value in sync with a URL search param so sidebar
 * deep-links (e.g. ?programme=Yoga) open the matching filtered view.
 */
export function useQueryFilter(param: string, fallback: string) {
  const [searchParams, setSearchParams] = useSearchParams()
  const fromUrl = searchParams.get(param)
  const [value, setValueState] = useState(fromUrl ?? fallback)

  useEffect(() => {
    setValueState(fromUrl ?? fallback)
  }, [fallback, fromUrl])

  const setValue = useCallback(
    (next: string) => {
      setValueState(next)
      setSearchParams(
        (current) => {
          const params = new URLSearchParams(current)
          if (!next || next === fallback || next.startsWith('All ')) {
            params.delete(param)
          } else {
            params.set(param, next)
          }
          return params
        },
        { replace: true },
      )
    },
    [fallback, param, setSearchParams],
  )

  return [value, setValue] as const
}
