"use client";

import { AnimatePresence, motion } from "motion/react";
import { HelpCircle, Leaf, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAppContext } from "./app-context";
import { cn } from "@/lib/utils";

export function Sidebar({
  collapsed,
  mobileOpen,
  onCollapse,
  onMobileClose,
}: {
  collapsed: boolean;
  mobileOpen: boolean;
  onCollapse: () => void;
  onMobileClose: () => void;
}) {
  const pathname = usePathname();
  const { visibleNavigation } = useAppContext();
  return (
    <>
      <AnimatePresence>
        {mobileOpen && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[1px] lg:hidden"
            onClick={onMobileClose}
            aria-label="Close navigation"
          />
        )}
      </AnimatePresence>
      <motion.aside
        animate={{ width: collapsed ? 76 : 256 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className={cn(
          "bg-sidebar text-sidebar-foreground fixed inset-y-0 left-0 z-50 flex flex-col overflow-hidden shadow-xl lg:translate-x-0 lg:shadow-none",
          mobileOpen ? "w-64 translate-x-0" : "w-64 -translate-x-full",
          "transition-transform duration-200",
        )}
      >
        <div className="flex h-16 shrink-0 items-center border-b border-white/10 px-[22px]">
          <div className="text-sidebar flex size-8 shrink-0 items-center justify-center rounded-lg bg-white">
            <Leaf className="size-4 fill-current" />
          </div>
          <AnimatePresence initial={false}>
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className="ml-3 text-lg font-semibold tracking-[-0.03em] whitespace-nowrap"
              >
                Ledgerly
              </motion.span>
            )}
          </AnimatePresence>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Main navigation">
          {visibleNavigation.map(({ key, label, href, icon: Icon, badge }) => {
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link
                key={key}
                href={href}
                onClick={onMobileClose}
                className={cn(
                  "group relative flex h-10 items-center rounded-lg px-3 text-sm font-medium text-white/68 transition-[background-color,color,transform] hover:translate-x-0.5 hover:bg-white/8 hover:text-white",
                  active && "bg-white/12 text-white",
                  collapsed && "lg:justify-center lg:px-0",
                )}
                aria-current={active ? "page" : undefined}
              >
                {active && (
                  <motion.span
                    layoutId="sidebar-active"
                    className="absolute inset-y-2 left-0 w-0.5 rounded-r-full bg-emerald-300"
                  />
                )}
                <Icon className="size-[18px] shrink-0" />
                {!collapsed && (
                  <>
                    <span className="ml-3 whitespace-nowrap">{label}</span>
                    {badge ? (
                      <span className="ml-auto rounded-full bg-white/10 px-2 py-0.5 text-[11px]">
                        {badge}
                      </span>
                    ) : null}
                  </>
                )}
              </Link>
            );
          })}
        </nav>
        <div className="space-y-1 border-t border-white/10 p-3">
          <Link
            href="/settings"
            className={cn(
              "flex h-9 items-center rounded-lg px-3 text-sm text-white/60 hover:bg-white/8 hover:text-white",
              collapsed && "lg:justify-center lg:px-0",
            )}
          >
            <HelpCircle className="size-4 shrink-0" />
            {!collapsed && <span className="ml-3">Help center</span>}
          </Link>
          <button
            onClick={onCollapse}
            className="hidden h-9 w-full items-center rounded-lg px-3 text-sm text-white/60 hover:bg-white/8 hover:text-white lg:flex"
          >
            {collapsed ? (
              <PanelLeftOpen className="mx-auto size-4" />
            ) : (
              <>
                <PanelLeftClose className="size-4" />
                <span className="ml-3">Collapse</span>
              </>
            )}
          </button>
        </div>
      </motion.aside>
    </>
  );
}
