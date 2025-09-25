"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  IconCamera,
  IconChartBar,
  IconDashboard,
  IconDatabase,
  IconHelp,
  IconInnerShadowTop,
  IconSearch,
  IconSettings,
  IconUsers,
} from "@tabler/icons-react"

import { NavMain } from "@/components/nav-main"
import { NavSecondary } from "@/components/nav-secondary"
import { NavUser } from "@/components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import type { SessionUser } from "@/lib/auth/session"

const NAV_MAIN = [
  {
    title: "Overview",
    url: "/",
    icon: IconDashboard,
  },
  {
    title: "Campaigns",
    url: "/campaigns",
    icon: IconChartBar,
  },
  {
    title: "Lead Funnel",
    url: "/leads",
    icon: IconUsers,
  },
  {
    title: "Channels",
    url: "/channels",
    icon: IconCamera,
  },
  {
    title: "Inventory",
    url: "/inventory",
    icon: IconDatabase,
  },
]

const navSecondary = [
  {
    title: "Settings",
    url: "#",
    icon: IconSettings,
  },
  {
    title: "Support",
    url: "#",
    icon: IconHelp,
  },
  {
    title: "Search",
    url: "#",
    icon: IconSearch,
  },
]

export type AppSidebarProps = React.ComponentProps<typeof Sidebar> & {
  user: SessionUser
}

export function AppSidebar({ user, ...props }: AppSidebarProps) {
  const initials = React.useMemo(() => {
    return user.name
      .split(" ")
      .filter(Boolean)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase()
  }, [user.name])

  const pathname = usePathname()
  const navMain = React.useMemo(
    () =>
      NAV_MAIN.map((item) => ({
        ...item,
        isActive: pathname === item.url,
      })),
    [pathname],
  )

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:!p-1.5"
            >
              <Link href="/">
                <IconInnerShadowTop className="!size-5" />
                <span className="text-base font-semibold">UDEC Marketing</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navMain} />
        <NavSecondary items={navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser
          user={{
            name: user.name,
            email: user.email,
            avatar: `https://avatar.vercel.sh/${encodeURIComponent(
              user.email,
            )}.svg?text=${initials}`,
            initials,
          }}
        />
      </SidebarFooter>
    </Sidebar>
  )
}
