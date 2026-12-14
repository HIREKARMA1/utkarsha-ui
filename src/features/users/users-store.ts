import { useSyncExternalStore } from 'react'
import { MOCK_USERS } from '@/features/users/mock-data'
import type { ManagedUser } from '@/features/users/types'

const STORAGE_KEY = 'utkarsha.users.v1'

const listeners = new Set<() => void>()
let users = readUsers()

function readUsers(): ManagedUser[] {
  if (typeof window === 'undefined') return MOCK_USERS
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as ManagedUser[]) : MOCK_USERS
  } catch {
    return MOCK_USERS
  }
}

function setUsers(next: ManagedUser[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  users = next
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return
    users = readUsers()
    listener()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

export function useManagedUsers(): ManagedUser[] {
  return useSyncExternalStore(subscribe, () => users)
}

export function addUser(user: ManagedUser) {
  setUsers([user, ...users])
}

export function updateUser(id: string, patch: Partial<ManagedUser>) {
  setUsers(users.map((user) => (user.id === id ? { ...user, ...patch } : user)))
}

export function deleteUser(id: string) {
  setUsers(users.filter((user) => user.id !== id))
}
