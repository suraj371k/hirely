import {
  Briefcase,
  CalendarDays,
  CircleHelp,
  LayoutDashboard,
  Settings,
  Users,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
};

export const navItems: NavItem[] = [
  { title: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { title: "Jobs", href: "/admin/jobs", icon: Briefcase },
  { title: "Interviews", href: "/admin/interviews", icon: CalendarDays },
  { title: "Team", href: "/admin/team", icon: Users },
  { title: "Settings", href: "/admin/settings", icon: Settings },
  { title: "Help", href: "/help", icon: CircleHelp },
];

export function isActivePath(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}
