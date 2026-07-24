"use client";

import { AnimatePresence, motion } from "motion/react";
import { Bot, CheckSquare2, FileSearch, MessageSquare, Plus, Upload, X } from "lucide-react";
import { useState } from "react";
import { useAppContext } from "./app-context";

const icons = {
  "Upload Document": Upload,
  "Create Task": CheckSquare2,
  "Message Client": MessageSquare,
  "Message Tax Team": MessageSquare,
  "Message Preparer": MessageSquare,
  "Review Return": FileSearch,
  "AI Analysis": Bot,
};

export function QuickActionMenu() {
  const [open, setOpen] = useState(false);
  const { quickActions } = useAppContext();
  return (
    <div className="fixed right-5 bottom-5 z-30 flex flex-col items-end gap-2 sm:right-7 sm:bottom-7">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            className="bg-popover mb-1 w-56 rounded-xl border p-1.5 shadow-[var(--shadow-md)]"
          >
            {quickActions.map((action, index) => {
              const Icon = icons[action as keyof typeof icons] ?? Plus;
              return (
                <motion.button
                  key={action}
                  initial={{ opacity: 0, x: 6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.025 }}
                  onClick={() => setOpen(false)}
                  className="hover:bg-muted flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium"
                >
                  <Icon className="text-muted-foreground size-4" />
                  {action}
                </motion.button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
      <button
        onClick={() => setOpen((value) => !value)}
        className="bg-primary text-primary-foreground flex h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold shadow-lg transition-transform hover:scale-[1.02] active:scale-[0.98]"
        aria-expanded={open}
        aria-label="Quick actions"
      >
        {open ? <X className="size-4" /> : <Plus className="size-4" />}
        <span className="hidden sm:inline">Quick actions</span>
      </button>
    </div>
  );
}
