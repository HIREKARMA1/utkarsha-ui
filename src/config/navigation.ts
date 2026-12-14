import type { NavItem, UserRole } from '@/types'

/**
 * Admin IA: shared ops at the top, then role workspaces as dropdowns
 * so Yoga / Tuition / SRC each keep reports, classes, and related tools together.
 */
export const ADMIN_NAV: NavItem[] = [
  { title: 'Dashboard', href: '/admin/dashboard', icon: 'LayoutDashboard' },
  { title: 'Users', href: '/admin/users', icon: 'Users' },
  { title: 'Areas', href: '/admin/locations', icon: 'MapPin' },
  {
    title: 'Yoga Teacher',
    icon: 'Activity',
    children: [
      {
        title: 'Yoga Daily Report',
        href: '/admin/daily-reports?programme=Yoga',
        icon: 'FileText',
      },
      {
        title: 'Yoga Classes',
        href: '/admin/batches?programme=Yoga',
        icon: 'Layers',
      },
      {
        title: 'Yoga Teachers',
        href: '/admin/teachers?type=Yoga',
        icon: 'GraduationCap',
      },
      {
        title: 'Yoga Students',
        href: '/admin/students?programme=Yoga',
        icon: 'UserRound',
      },
      {
        title: 'Photo Verification',
        href: '/admin/photo-verification',
        icon: 'Image',
      },
    ],
  },
  {
    title: 'Tuition Teacher',
    icon: 'GraduationCap',
    children: [
      {
        title: 'Teacher Daily Report',
        href: '/admin/daily-reports?programme=Teacher',
        icon: 'FileText',
      },
      {
        title: 'Tuition Classes',
        href: '/admin/batches?programme=Tuition',
        icon: 'Layers',
      },
      {
        title: 'Tuition Teachers',
        href: '/admin/teachers?type=Tuition',
        icon: 'GraduationCap',
      },
      {
        title: 'Tuition Students',
        href: '/admin/students?programme=Tuition',
        icon: 'UserRound',
      },
      {
        title: 'Attendance',
        href: '/admin/attendance?programme=Tuition',
        icon: 'ClipboardCheck',
      },
    ],
  },
  {
    title: 'SRC Worker',
    icon: 'Building2',
    children: [
      {
        title: 'SRC Members',
        href: '/admin/users?section=src',
        icon: 'Users',
      },
      {
        title: 'SRC Daily Report',
        href: '/admin/src-reports',
        icon: 'FileText',
      },
      {
        title: 'SRC Applications',
        href: '/admin/src-applications',
        icon: 'Building2',
      },
    ],
  },
  { title: 'Analytics', href: '/admin/analytics', icon: 'BarChart3' },
]

/** Yoga teacher workspace (matches field dashboard IA) */
export const YOGA_TEACHER_NAV: NavItem[] = [
  { title: 'Dashboard', href: '/yoga/dashboard', icon: 'LayoutDashboard' },
  { title: 'My Classes', href: '/yoga/classes', icon: 'Layers' },
  { title: 'Students', href: '/yoga/students', icon: 'UserRound' },
  { title: 'Daily Report', href: '/yoga/reports', icon: 'FileText' },
  { title: 'Photos', href: '/yoga/photos', icon: 'Image' },
  { title: 'My Reports', href: '/yoga/history', icon: 'History' },
  { title: 'My Profile', href: '/yoga/profile', icon: 'CircleUser' },
]

/** Teacher: classes + student records → EOD report + photo for admin */
export const TEACHER_NAV: NavItem[] = [
  { title: 'Dashboard', href: '/teacher/dashboard', icon: 'LayoutDashboard' },
  { title: 'My Classes', href: '/teacher/classes', icon: 'Layers' },
  { title: 'Student Records', href: '/teacher/students', icon: 'UserRound' },
  { title: 'Class Attendance', href: '/teacher/attendance', icon: 'ClipboardCheck' },
  { title: 'Submit Report', href: '/teacher/submit-report', icon: 'Camera' },
  { title: 'My Reports', href: '/teacher/reports', icon: 'FileText' },
  { title: 'My Profile', href: '/teacher/profile', icon: 'CircleUser' },
]

/** SRC: schemes + applicants today → daily update for admin review */
export const SRC_NAV: NavItem[] = [
  { title: 'Dashboard', href: '/src/dashboard', icon: 'LayoutDashboard' },
  { title: 'Applicants', href: '/src/applicants', icon: 'UserRound' },
  { title: 'Schemes', href: '/src/schemes', icon: 'ClipboardList' },
  { title: 'End-of-Day Report', href: '/src/daily-update', icon: 'FileText' },
  { title: 'My Reports', href: '/src/updates', icon: 'ClipboardCheck' },
  { title: 'My Profile', href: '/src/profile', icon: 'CircleUser' },
]

export const NAV_BY_ROLE: Record<UserRole, NavItem[]> = {
  ADMIN: ADMIN_NAV,
  YOGA_TEACHER: YOGA_TEACHER_NAV,
  TEACHER: TEACHER_NAV,
  SRC: SRC_NAV,
}

export const DASHBOARD_PATH_BY_ROLE: Record<UserRole, string> = {
  ADMIN: '/admin/dashboard',
  YOGA_TEACHER: '/yoga/dashboard',
  TEACHER: '/teacher/dashboard',
  SRC: '/src/dashboard',
}

export const PROFILE_PATH_BY_ROLE: Record<UserRole, string> = {
  ADMIN: '/admin/profile',
  YOGA_TEACHER: '/yoga/profile',
  TEACHER: '/teacher/profile',
  SRC: '/src/profile',
}

/** Match a nav href that may include query params against the current location. */
export function isNavHrefActive(
  href: string,
  pathname: string,
  search: string,
): boolean {
  const [path, query = ''] = href.split('?')
  if (pathname !== path) return false
  if (!query) {
    // Bare path is active only when no programme/type filter is applied,
    // so role-filtered siblings don't all light up together.
    const params = new URLSearchParams(search)
    return (
      !params.get('programme') &&
      !params.get('type') &&
      !params.get('section')
    )
  }
  const expected = new URLSearchParams(query)
  const actual = new URLSearchParams(search)
  for (const [key, value] of expected.entries()) {
    if (actual.get(key) !== value) return false
  }
  return true
}

export function isNavGroupActive(
  item: NavItem,
  pathname: string,
  search: string,
): boolean {
  if (!item.children?.length) return false
  return item.children.some(
    (child) =>
      child.href != null && isNavHrefActive(child.href, pathname, search),
  )
}
