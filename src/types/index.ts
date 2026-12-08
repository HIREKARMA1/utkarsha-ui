import type { ReactNode } from 'react'

export type UserRole = 'ADMIN' | 'YOGA_TEACHER' | 'TEACHER'

export interface NavItem {
  title: string
  href: string
  icon: string
}

export interface BreadcrumbItem {
  label: string
  href?: string
}

export interface StatCardData {
  title: string
  value: string | number
  description?: string
  trend?: {
    value: string
    direction: 'up' | 'down' | 'neutral'
  }
  icon?: string
}

export interface TableColumn<T> {
  key: keyof T | string
  header: string
  className?: string
  render?: (row: T) => ReactNode
}

export interface PaginationMeta {
  page: number
  pageSize: number
  total: number
}

export interface DevUser {
  id: string
  name: string
  email: string
  role: UserRole
}

export type StatusVariant =
  | 'default'
  | 'success'
  | 'warning'
  | 'destructive'
  | 'info'
  | 'muted'
