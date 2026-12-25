"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  User,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import HirelyLogo from "@/features/auth/components/hirely-logo";
import { useCurrentUser, useLogout } from "@/features/auth/hooks";
import { candidateNavItems, isCandidateNavActive } from "../nav-items";

const barClassName =
  "sticky top-0 z-30 border-b border-zinc-200 bg-white";
const innerClassName =
  "mx-auto flex h-14 w-full max-w-5xl items-center justify-between gap-4 px-4 sm:px-6";

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

// Shown while the page is loading, so the bar doesn't jump in
export function CandidateNavbarFallback() {
  return (
    <header className={barClassName}>
      <div className={innerClassName}>
        <HirelyLogo />
      </div>
    </header>
  );
}

export default function CandidateNavbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const { data: user, isLoading } = useCurrentUser();
  const { mutate: logout, isPending: isLoggingOut } = useLogout();

  const isCandidate = user?.type === "CANDIDATE";
  // Visitors (and employers browsing jobs) only see the public Jobs link
  const items = candidateNavItems.filter(
    (item) => !item.requiresLogin || isCandidate,
  );

  return (
    <header className={barClassName}>
      <div className={innerClassName}>
        <div className="flex min-w-0 items-center gap-1 sm:gap-6">
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Open menu"
                className="text-zinc-600 md:hidden"
              >
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64">
              <SheetHeader>
                <SheetTitle>Menu</SheetTitle>
              </SheetHeader>
              <nav aria-label="Main" className="flex flex-col gap-1 px-3">
                {items.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    aria-current={
                      isCandidateNavActive(pathname, item) ? "page" : undefined
                    }
                    className={`rounded-md px-3 py-2 text-[13px] font-medium ${
                      isCandidateNavActive(pathname, item)
                        ? "bg-blue-50 text-blue-600"
                        : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
                    }`}
                  >
                    {item.title}
                  </Link>
                ))}
              </nav>
            </SheetContent>
          </Sheet>

          <HirelyLogo />

          <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
            {items.map((item) => {
              const active = isCandidateNavActive(pathname, item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors ${
                    active
                      ? "bg-blue-50 text-blue-600"
                      : "text-zinc-600 hover:text-zinc-900"
                  }`}
                >
                  {item.title}
                </Link>
              );
            })}
          </nav>
        </div>

        {isLoading ? (
          <Skeleton className="size-7 rounded-full" />
        ) : user ? (
          <div className="flex items-center gap-1.5">
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Notifications"
              className="text-zinc-500"
            >
              <Bell />
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  aria-label="Account menu"
                  className="flex items-center gap-1 rounded-full p-0.5 pr-1.5 transition-colors outline-none hover:bg-zinc-50 focus-visible:ring-[3px] focus-visible:ring-blue-600/20"
                >
                  <Avatar className="size-7">
                    <AvatarFallback className="bg-zinc-100 text-[11px] font-medium text-zinc-700">
                      {getInitials(user.name)}
                    </AvatarFallback>
                  </Avatar>
                  <ChevronDown className="size-3.5 text-zinc-400" />
                </button>
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="font-normal">
                  <p className="truncate text-[13px] font-medium text-zinc-900">
                    {user.name}
                  </p>
                  <p className="truncate text-[11px] text-zinc-500">
                    {user.email}
                  </p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />

                {isCandidate ? (
                  <DropdownMenuItem asChild>
                    <Link href="/candidate/profile">
                      <User />
                      Profile
                    </Link>
                  </DropdownMenuItem>
                ) : (
                  <DropdownMenuItem asChild>
                    <Link href="/admin/dashboard">
                      <LayoutDashboard />
                      Go to admin dashboard
                    </Link>
                  </DropdownMenuItem>
                )}

                <DropdownMenuItem
                  onSelect={() => logout()}
                  disabled={isLoggingOut}
                  className="text-red-600 focus:bg-red-50 focus:text-red-600"
                >
                  <LogOut />
                  {isLoggingOut ? "Logging out..." : "Log out"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Button
              asChild
              variant="ghost"
              className="h-8 rounded-md px-3 text-[13px] font-medium text-zinc-700 shadow-none hover:bg-zinc-50 hover:text-zinc-900"
            >
              <Link href="/login">Log in</Link>
            </Button>
            <Button
              asChild
              className="h-8 rounded-md bg-[#2563EB] px-3.5 text-[13px] font-medium text-white shadow-none hover:bg-[#1D4ED8]"
            >
              <Link href="/signup">Sign up</Link>
            </Button>
          </div>
        )}
      </div>
    </header>
  );
}
