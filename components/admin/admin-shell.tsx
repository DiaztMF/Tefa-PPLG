"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Briefcase,
  ChevronsUpDown,
  ExternalLink,
  KeyRound,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Newspaper,
  Users,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { ChangePasswordDialog } from "@/components/auth/change-password-dialog";
import { Logo } from "@/components/logo";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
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
} from "@/components/ui/sidebar";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";

interface AdminShellProps {
  mustChangePassword?: boolean;
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  {
    href: "/admin/projects",
    label: "Kelola Proyek",
    icon: Briefcase,
    exact: false,
  },
  { href: "/admin/students", label: "Data Siswa", icon: Users, exact: false },
  {
    href: "/admin/briefs",
    label: "Inbound Briefs",
    icon: MessageSquare,
    exact: false,
  },
  {
    href: "/admin/news",
    label: "Berita & Artikel",
    icon: Newspaper,
    exact: false,
  },
] as const;

function getPageTitle(pathname: string): string {
  if (pathname === "/admin") return "Overview";
  if (pathname.startsWith("/admin/projects")) return "Kelola Proyek";
  if (pathname.startsWith("/admin/students")) return "Data Siswa";
  if (pathname.startsWith("/admin/briefs")) return "Inbound Briefs";
  if (pathname.startsWith("/admin/news")) return "Berita & Artikel";
  return "Admin Studio";
}

export function AdminShell({
  mustChangePassword = false,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const pageTitle = getPageTitle(pathname);
  const [isForcedOpen, setIsForcedOpen] = useState(mustChangePassword);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);

  const handleSignOut = async () => {
    try {
      await authClient.signOut();
    } finally {
      router.push("/login?role=admin");
      router.refresh();
    }
  };

  return (
    <TooltipProvider>
      <SidebarProvider className="bg-slate-100">
        <Sidebar variant="inset" collapsible="offcanvas" className="bg-slate-100">
          <SidebarHeader className="px-3 py-3">
            <SidebarMenu>
              <SidebarMenuItem>
                <Logo href="/admin" size={28} showText subtitle="CMS Studio" />
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarHeader>

          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Manajemen Konten</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const isActive = item.exact
                      ? pathname === item.href
                      : pathname === item.href ||
                        pathname.startsWith(`${item.href}/`);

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
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            <SidebarGroup>
              <SidebarGroupLabel>Portal Publik</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild tooltip="Lihat Portal Publik">
                      <Link href="/">
                        <ExternalLink className="h-4 w-4" />
                        <span>Lihat Portal Publik</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>

          <SidebarFooter>
            <SidebarMenu>
              <SidebarMenuItem>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <SidebarMenuButton
                      size="lg"
                      className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                    >
                      <Avatar className="h-8 w-8 rounded-lg border border-border">
                        <AvatarFallback className="rounded-lg bg-secondary text-xs font-semibold text-primary">
                          AD
                        </AvatarFallback>
                      </Avatar>
                      <div className="grid flex-1 text-left text-sm leading-tight">
                        <span className="truncate font-medium">
                          Admin TeFa PPLG
                        </span>
                        <span className="truncate text-xs text-muted-foreground">
                          CMS Administrator
                        </span>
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
                          <AvatarFallback className="rounded-lg bg-secondary text-xs font-semibold text-primary">
                            AD
                          </AvatarFallback>
                        </Avatar>
                        <div className="grid flex-1 text-left text-sm leading-tight">
                          <span className="truncate font-medium">
                            Admin TeFa PPLG
                          </span>
                          <span className="truncate text-xs text-muted-foreground">
                            CMS Administrator
                          </span>
                        </div>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => setIsChangePasswordOpen(true)}
                    >
                      <KeyRound className="mr-2 h-4 w-4" />
                      Ubah Kata Sandi
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={handleSignOut}
                      className="text-destructive focus:text-destructive"
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      Keluar Sesi Admin
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
        </Sidebar>

        <SidebarInset>
          <header className="flex h-12 shrink-0 items-center gap-2 border-b border-border px-4 lg:px-6">
            <SidebarTrigger className="-ml-1" />
            <Separator
              orientation="vertical"
              className="mx-2 data-[orientation=vertical]:h-4"
            />
            <h1 className="text-sm font-medium text-foreground">{pageTitle}</h1>
          </header>

          <main
            id="main-content"
            tabIndex={-1}
            className="flex-1 p-4 sm:p-6 lg:p-8 outline-none"
          >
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
  );
}
