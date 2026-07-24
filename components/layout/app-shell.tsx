"use client";

import { AnimatePresence, motion } from "motion/react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AppProvider, useAppContext } from "./app-context";
import { NotificationPanel } from "./notification-panel";
import { QuickActionMenu } from "./quick-action-menu";
import { SearchOverlay } from "./search-overlay";
import { Sidebar } from "./sidebar";
import { TopNav } from "./top-nav";
import { cn } from "@/lib/utils";

function Shell({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { visibleNavigation } = useAppContext();
  useEffect(() => {
    const permitted =
      pathname === "/" || visibleNavigation.some((item) => pathname.startsWith(item.href));
    if (!permitted) router.replace("/");
  }, [pathname, router, visibleNavigation]);
  return (
    <div className="min-h-screen">
      <Sidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onCollapse={() => setCollapsed((value) => !value)}
        onMobileClose={() => setMobileOpen(false)}
      />
      <div
        className={cn(
          "min-h-screen transition-[padding] duration-200",
          collapsed ? "lg:pl-[76px]" : "lg:pl-64",
        )}
      >
        <TopNav
          onMenu={() => setMobileOpen(true)}
          onSearch={() => setSearchOpen(true)}
          onNotifications={() => setNotificationsOpen(true)}
        />
        <main>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -3 }}
              transition={{ duration: 0.16 }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
      <QuickActionMenu />
      <SearchOverlay open={searchOpen} onOpenChange={setSearchOpen} />
      <NotificationPanel open={notificationsOpen} onOpenChange={setNotificationsOpen} />
    </div>
  );
}

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppProvider>
      <Shell>{children}</Shell>
    </AppProvider>
  );
}

export const AppShell = DashboardLayout;
