import { useSyncExternalStore } from 'react'

/** A localStorage-backed list shared across components, seeded from mock data. */
export function createPersistedList<T extends { id: string }>(
  storageKey: string,
  seed: T[],
) {
  const listeners = new Set<() => void>()

  function read(): T[] {
    if (typeof window === 'undefined') return seed
    try {
      const raw = window.localStorage.getItem(storageKey)
      return raw ? (JSON.parse(raw) as T[]) : seed
    } catch {
      return seed
    }
  }

  let items = read()

  function setItems(next: T[]) {
    window.localStorage.setItem(storageKey, JSON.stringify(next))
    items = next
    listeners.forEach((listener) => listener())
  }

  function subscribe(listener: () => void) {
    listeners.add(listener)
    const onStorage = (event: StorageEvent) => {
      if (event.key !== storageKey) return
      items = read()
      listener()
    }
    window.addEventListener('storage', onStorage)
    return () => {
      listeners.delete(listener)
      window.removeEventListener('storage', onStorage)
    }
  }

  return {
    useItems: () => useSyncExternalStore(subscribe, () => items),
    remove: (id: string) => setItems(items.filter((item) => item.id !== id)),
  }
}
