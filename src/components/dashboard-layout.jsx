'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Home, Video, Settings } from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarInset,
  SidebarTrigger,
} from '@/components/ui/sidebar';

export default function DashboardLayout({ children }) {
  const pathname = usePathname();

  const sidebarItems = [
    {
      title: "Dashboard",
      url: "/dashboard/home",
      icon: Home,
      isActive: pathname === "/dashboard/home",
    },
    {
      title: "Create Video", 
      url: "/dashboard/create-video",
      icon: Video,
      isActive: pathname === "/dashboard/create-video",
    },
    {
      title: "Settings",
      url: "/dashboard/settings",
      icon: Settings,
      isActive: pathname === "/dashboard/settings",
    },
  ];

  const getPageTitle = () => {
    switch (pathname) {
      case '/dashboard':
      case '/dashboard/home':
        return 'Dashboard';
      case '/dashboard/create-video':
        return 'Professional Demo Video Generator';
      case '/dashboard/settings':
        return 'Settings';
      default:
        return 'UGCBuddie';
    }
  };

  return (
    <>
      <Sidebar>
        <SidebarHeader>
          <div className="p-4">
            <h2 className="text-lg font-bold">UGCBuddie</h2>
            <p className="text-sm text-muted-foreground">AI Demo Generator</p>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                {sidebarItems.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={item.isActive}>
                      <Link href={item.url}>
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
      </Sidebar>

      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <div className="flex-1">
            <h1 className="text-xl font-semibold">{getPageTitle()}</h1>
          </div>
        </header>

        {children}
      </SidebarInset>
    </>
  );
}