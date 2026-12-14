import {
  Activity,
  BarChart3,
  Building2,
  Camera,
  CircleUser,
  ClipboardCheck,
  ClipboardList,
  FileText,
  GraduationCap,
  History,
  Image,
  BookOpen,
  Ellipsis,
  Layers,
  LayoutDashboard,
  MapPin,
  Settings,
  UserRound,
  Users,
  type LucideIcon,
} from 'lucide-react'

const ICON_MAP: Record<string, LucideIcon> = {
  LayoutDashboard,
  Users,
  MapPin,
  GraduationCap,
  UserRound,
  Layers,
  ClipboardCheck,
  FileText,
  Image,
  BarChart3,
  CircleUser,
  Building2,
  Activity,
  Camera,
  ClipboardList,
  History,
  Settings,
  BookOpen,
  Ellipsis,
}

export function getNavIcon(name: string): LucideIcon {
  return ICON_MAP[name] ?? LayoutDashboard
}
