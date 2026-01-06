"use client"

import * as React from "react"
import { createClient } from "@/utils/supabase/client"
import {
  Frame,
  GalleryVerticalEnd,
  Map,
  Settings2,
  SquareTerminal,
} from "lucide-react"

import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"
import { TeamSwitcher } from "@/components/team-switcher"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar"
import { AudioWaveform } from "lucide-react"

// Initial sample data and menu configuration. User info will be replaced by Supabase auth when available.
const data = {
  user: {
    name: "Pengguna",
    email: "",
    avatar: "/avatars/default.png",
  },
  teams: [
    {
      name: "HARMONI",
      logo: GalleryVerticalEnd,
      plan: "High Availability Archive Monitoring System",
    },
  ],
  // Four main menus as requested (Indonesian labels)
  navMain: [
    {
      title: "Beranda",
      url: "/dashboard",
      icon: SquareTerminal,
      isActive: true,
      items: [],
    },
    {
      title: "Direktori Usaha",
      url: "/dashboard/direktori-usaha",
      icon: Map,
      items: [],
    },
    {
      title: "Survei",
      url: "/dashboard/survei",
      icon: AudioWaveform,
      items: [],
    },
    {
      title: "User",
      url: "/dashboard/user",
      icon: Settings2,
      items: [],
    },
  ],
  projects: [
    {
      name: "Design Engineering",
      url: "#",
      icon: Frame,
    },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const [user, setUser] = React.useState(data.user)
  const [isAdmin, setIsAdmin] = React.useState(false)

  React.useEffect(() => {
    const supabase = createClient()
    let mounted = true

    supabase.auth.getUser().then(async ({ data }) => {
      if (!mounted) return
      const u = data?.user
      if (u) {
        const metadata = (u.user_metadata ?? {}) as Record<string, unknown>
        const fullName = typeof metadata.full_name === "string" ? metadata.full_name : undefined
        const avatarUrl = typeof metadata.avatar_url === "string" ? metadata.avatar_url : undefined

        setUser({
          name: fullName || u.email || "Pengguna",
          email: u.email || "",
          avatar: avatarUrl || "/avatars/default.png",
        })

        try {
          // Fetch profile row to read roles
          const { data: profile, error } = await supabase
            .from('profiles')
            .select('role')
            .eq('id', u.id)
            .single()

          if (!mounted) return

          if (!error && profile) {
            const role = profile.role
            const roles = Array.isArray(role) ? role : typeof role === 'string' ? [role] : []
            const admin = roles.some((r: any) => typeof r === 'string' && r.toLowerCase().includes('admin'))
            setIsAdmin(admin)
          }
        } catch (err) {
          console.error('Failed to fetch profile roles:', err)
        }
      }
    }).catch((err) => {
      console.error("Failed to fetch supabase user:", err)
    })

    return () => {
      mounted = false
    }
  }, [])

  const navMainFiltered = data.navMain.filter((item) => {
    if (item.title === 'User' && !isAdmin) return false
    return true
  })

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={data.teams} />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navMainFiltered} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
