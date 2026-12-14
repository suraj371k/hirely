"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useLogout } from "@/features/auth/hooks";
import type { AuthUser } from "@/features/auth/schema";
import type { Organization } from "@/features/organization/schema";
import { isActivePath, navItems } from "../nav-items";

const roleLabels: Record<Organization["role"], string> = {
  OWNER: "Owner",
  ADMIN: "Admin",
  INTERVIEWER: "Interviewer",
};

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export default function AppSidebar({
  user,
  organization,
}: {
  user: AuthUser;
  organization: Organization;
}) {
  const pathname = usePathname();
  const { mutate: logout, isPending: isLoggingOut } = useLogout();

  return (
    <Sidebar>
      {/* Only one organization is allowed, so this is just a label, not a switcher */}
      <SidebarHeader className="border-b border-sidebar-border px-4 py-3.5">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="flex size-6 shrink-0 items-center justify-center rounded-md border border-zinc-300 bg-white text-[11px] font-semibold text-zinc-700"
          >
            {organization.name.charAt(0).toUpperCase()}
          </span>
          <span
            title={organization.name}
            className="truncate text-[13px] font-semibold text-zinc-900"
          >
            {organization.name}
          </span>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    asChild
                    isActive={isActivePath(pathname, item.href)}
                    className="text-[13px] text-zinc-600 data-[active=true]:bg-blue-50 data-[active=true]:font-medium data-[active=true]:text-blue-700"
                  >
                    <Link href={item.href}>
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="gap-1 border-t border-sidebar-border p-3">
        <div className="flex items-center gap-2.5 px-1 py-1.5">
          <Avatar className="size-8">
            <AvatarFallback className="bg-zinc-100 text-[11px] font-medium text-zinc-700">
              {getInitials(user.name)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 leading-tight">
            <p className="truncate text-[13px] font-medium text-zinc-900">
              {user.name}
            </p>
            <p className="truncate text-[11px] text-zinc-500">
              {roleLabels[organization.role]}
            </p>
          </div>
        </div>

        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={() => logout()}
              disabled={isLoggingOut}
              className="text-[13px] text-zinc-600 hover:bg-red-50 hover:text-red-600"
            >
              <LogOut />
              <span>{isLoggingOut ? "Logging out..." : "Log out"}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}

// Shown while the user and organization are still loading.
// (Plain skeletons: SidebarMenuSkeleton uses Math.random, which breaks prerendering.)
export function AppSidebarSkeleton() {
  return (
    <Sidebar>
      <SidebarHeader className="border-b border-sidebar-border px-4 py-3.5">
        <div className="flex items-center gap-2.5">
          <Skeleton className="size-6 rounded-md" />
          <Skeleton className="h-4 w-28" />
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent className="space-y-1">
            {navItems.map((item) => (
              <Skeleton key={item.href} className="h-8 w-full rounded-md" />
            ))}
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
