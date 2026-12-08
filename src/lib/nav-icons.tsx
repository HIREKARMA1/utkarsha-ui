import {
  BarChart3,
  CircleUser,
  ClipboardCheck,
  FileText,
  GraduationCap,
  Image,
  Layers,
  LayoutDashboard,
  MapPin,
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
}

export function getNavIcon(name: string): LucideIcon {
  return ICON_MAP[name] ?? LayoutDashboard
}
