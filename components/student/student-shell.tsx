"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  ChevronsUpDown,
  ExternalLink,
  FolderKanban,
  KeyRound,
  LayoutDashboard,
  LogOut,
  UserCircle,
  Users,
} from "lucide-react"
import { authClient } from "@/lib/auth-client"
import type { StudentItem } from "@/lib/db/queries"
import { ChangePasswordDialog } from "@/components/auth/change-password-dialog"
import { Logo } from "@/components/logo"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Separator } from "@/components/ui/separator"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"

interface StudentShellProps {
  student: StudentItem | null
  mustChangePassword?: boolean
  children: React.ReactNode
}

const NAV_ITEMS = [
  {
    href: "/student",
    label: "Ringkasan",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    href: "/student/projects",
    label: "Proyek Saya",
    icon: FolderKanban,
    exact: false,
  },
  {
    href: "/student/profile",
    label: "Profil Saya",
    icon: UserCircle,
    exact: false,
  },
] as const

function getPageTitle(pathname: string): string {
  if (pathname === "/student") return "Ringkasan"
  if (pathname.startsWith("/student/projects")) return "Proyek Saya"
  if (pathname.startsWith("/student/submit")) return "Ajukan Proyek"
  if (pathname.startsWith("/student/profile")) return "Profil Saya"
  return "Dashboard"
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}

export function StudentShell({
  student,
  mustChangePassword = false,
  children,
}: StudentShellProps) {
  const pathname = usePathname()
  const router = useRouter()
  const pageTitle = getPageTitle(pathname)
  const [isForcedOpen, setIsForcedOpen] = useState(mustChangePassword)
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false)

  async function handleLogout() {
    await authClient.signOut()
    router.push("/login?role=student")
    router.refresh()
  }

  return (
    <TooltipProvider>
      <SidebarProvider className="bg-slate-100">
        <Sidebar variant="inset" collapsible="offcanvas" className="bg-slate-100">
          <SidebarHeader className="px-3 py-3">
            <SidebarMenu>
              <SidebarMenuItem>
                <Logo href="/" size={28} showText subtitle="Student Workspace" />
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarHeader>

          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupContent>
                <SidebarMenu>
                  {NAV_ITEMS.map((item) => {
                    const isActive = item.exact
                      ? pathname === item.href
                      : pathname === item.href ||
                        pathname.startsWith(`${item.href}/`)
                    const Icon = item.icon

                    return (
                      <SidebarMenuItem key={item.href}>
                        <SidebarMenuButton
                          asChild
                          isActive={isActive}
                          tooltip={item.label}
                          className="data-[active=true]:bg-primary data-[active=true]:font-medium data-[active=true]:text-primary-foreground data-[active=true]:shadow-xs"
                        >
                          <Link href={item.href}>
                            <Icon className="h-4 w-4" />
                            <span>{item.label}</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    )
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            <SidebarGroup>
              <SidebarGroupLabel>Portal Publik</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild tooltip="Direktori Talenta">
                      <Link href="/students">
                        <Users className="h-4 w-4" />
                        <span>Direktori Talenta</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild tooltip="Katalog Showcase">
                      <Link href="/showcase">
                        <ExternalLink className="h-4 w-4" />
                        <span>Katalog Showcase</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>

          <SidebarFooter>
            {student && (
              <SidebarMenu>
                <SidebarMenuItem>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <SidebarMenuButton
                        size="lg"
                        className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                      >
                        <Avatar className="h-8 w-8 rounded-lg border border-border">
                          <AvatarImage
                            src={student.avatar || undefined}
                            alt={student.name}
                          />
                          <AvatarFallback className="rounded-lg bg-secondary text-xs font-semibold text-primary">
                            {getInitials(student.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="grid flex-1 text-left text-sm leading-tight">
                          <span className="truncate font-medium">
                            {student.name}
                          </span>
                          {student.email && (
                            <span className="truncate text-xs text-muted-foreground">
                              {student.email}
                            </span>
                          )}
                        </div>
                        <ChevronsUpDown className="ml-auto size-4" />
                      </SidebarMenuButton>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
                      side="right"
                      align="end"
                      sideOffset={4}
                    >
                      <DropdownMenuLabel className="p-0 font-normal">
                        <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                          <Avatar className="h-8 w-8 rounded-lg border border-border">
                            <AvatarImage
                              src={student.avatar || undefined}
                              alt={student.name}
                            />
                            <AvatarFallback className="rounded-lg bg-secondary text-xs font-semibold text-primary">
                              {getInitials(student.name)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="grid flex-1 text-left text-sm leading-tight">
                            <span className="truncate font-medium">
                              {student.name}
                            </span>
                            {student.email && (
                              <span className="truncate text-xs text-muted-foreground">
                                {student.email}
                              </span>
                            )}
                          </div>
                        </div>
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                        <Link href="/student/profile">
                          <UserCircle className="mr-2 h-4 w-4" />
                          Profil Saya
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => setIsChangePasswordOpen(true)}
                      >
                        <KeyRound className="mr-2 h-4 w-4" />
                        Ubah Kata Sandi
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={handleLogout}
                        className="text-destructive focus:text-destructive"
                      >
                        <LogOut className="mr-2 h-4 w-4" />
                        Keluar
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </SidebarMenuItem>
              </SidebarMenu>
            )}
          </SidebarFooter>
        </Sidebar>

        <SidebarInset>
          <header className="flex h-12 shrink-0 items-center gap-2 border-b border-border px-4 lg:px-6">
            <SidebarTrigger className="-ml-1" />
            <Separator
              orientation="vertical"
              className="mx-2 data-[orientation=vertical]:h-4"
            />
            <h1 className="text-sm font-medium text-foreground">
              {pageTitle}
            </h1>
          </header>

          <main id="main-content" tabIndex={-1} className="flex-1 p-4 sm:p-6 lg:p-8 outline-none">
            <div className="mx-auto max-w-6xl">{children}</div>
          </main>
          <Toaster position="top-right" />
          <ChangePasswordDialog
            open={isForcedOpen}
            forced
            onSuccess={() => setIsForcedOpen(false)}
          />
          <ChangePasswordDialog
            open={!isForcedOpen && isChangePasswordOpen}
            onOpenChange={setIsChangePasswordOpen}
          />
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}
