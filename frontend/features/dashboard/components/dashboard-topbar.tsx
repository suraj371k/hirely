"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Plus, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { isActivePath, navItems } from "../nav-items";

export default function DashboardTopbar({
  organizationName,
}: {
  organizationName?: string;
}) {
  const pathname = usePathname();
  const currentPage =
    navItems.find((item) => isActivePath(pathname, item.href))?.title ??
    "Dashboard";

  return (
    <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-3 border-b border-zinc-200 bg-white px-4">
      <SidebarTrigger className="-ml-1 text-zinc-500" />
      <Separator orientation="vertical" className="data-[orientation=vertical]:h-4" />

      <nav
        aria-label="Breadcrumb"
        className="flex min-w-0 items-center gap-1.5 text-[12px]"
      >
        {organizationName ? (
          <span className="truncate text-zinc-500">{organizationName}</span>
        ) : (
          <Skeleton className="h-3.5 w-20" />
        )}
        <span aria-hidden="true" className="text-zinc-300">
          /
        </span>
        <span className="font-medium whitespace-nowrap text-zinc-900">
          {currentPage}
        </span>
      </nav>

      <div className="ml-auto flex items-center gap-2">
        <div className="relative hidden w-64 md:block">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-zinc-400"
          />
          <Input
            type="search"
            placeholder="Search jobs or candidates"
            aria-label="Search jobs or candidates"
            className="h-8 rounded-md border-zinc-200 bg-white pl-8 text-[12px] shadow-none placeholder:text-zinc-400 focus-visible:border-blue-600 focus-visible:ring-blue-600/15"
          />
        </div>

        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Notifications"
          className="text-zinc-500"
        >
          <Bell />
        </Button>

        <Button
          asChild
          className="h-8 rounded-md bg-[#2563EB] px-3 text-[12px] font-medium text-white shadow-none hover:bg-[#1D4ED8]"
        >
          <Link href="/admin/jobs/new">
            <Plus />
            Create job
          </Link>
        </Button>
      </div>
    </header>
  );
}
