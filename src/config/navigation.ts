import type { NavItem, UserRole } from '@/types'

export const ADMIN_NAV: NavItem[] = [
  { title: 'Dashboard', href: '/admin/dashboard', icon: 'LayoutDashboard' },
  { title: 'Users', href: '/admin/users', icon: 'Users' },
  { title: 'Locations', href: '/admin/locations', icon: 'MapPin' },
  { title: 'Teachers', href: '/admin/teachers', icon: 'GraduationCap' },
  { title: 'Students', href: '/admin/students', icon: 'UserRound' },
  { title: 'Batches', href: '/admin/batches', icon: 'Layers' },
  { title: 'Attendance', href: '/admin/attendance', icon: 'ClipboardCheck' },
  { title: 'Daily Reports', href: '/admin/daily-reports', icon: 'FileText' },
  { title: 'Photo Verification', href: '/admin/photo-verification', icon: 'Image' },
  { title: 'Analytics', href: '/admin/analytics', icon: 'BarChart3' },
]

export const YOGA_TEACHER_NAV: NavItem[] = [
  { title: 'Dashboard', href: '/yoga/dashboard', icon: 'LayoutDashboard' },
  { title: 'My Batches', href: '/yoga/batches', icon: 'Layers' },
  { title: 'My Students', href: '/yoga/students', icon: 'UserRound' },
  { title: 'Attendance', href: '/yoga/attendance', icon: 'ClipboardCheck' },
  { title: 'Daily Reports', href: '/yoga/daily-reports', icon: 'FileText' },
  { title: 'My Profile', href: '/yoga/profile', icon: 'CircleUser' },
]

export const TEACHER_NAV: NavItem[] = [
  { title: 'Dashboard', href: '/teacher/dashboard', icon: 'LayoutDashboard' },
  { title: 'My Batches', href: '/teacher/batches', icon: 'Layers' },
  { title: 'My Students', href: '/teacher/students', icon: 'UserRound' },
  { title: 'Attendance', href: '/teacher/attendance', icon: 'ClipboardCheck' },
  { title: 'Daily Reports', href: '/teacher/daily-reports', icon: 'FileText' },
  { title: 'My Profile', href: '/teacher/profile', icon: 'CircleUser' },
]

export const NAV_BY_ROLE: Record<UserRole, NavItem[]> = {
  ADMIN: ADMIN_NAV,
  YOGA_TEACHER: YOGA_TEACHER_NAV,
  TEACHER: TEACHER_NAV,
}

export const DASHBOARD_PATH_BY_ROLE: Record<UserRole, string> = {
  ADMIN: '/admin/dashboard',
  YOGA_TEACHER: '/yoga/dashboard',
  TEACHER: '/teacher/dashboard',
}
