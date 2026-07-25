"use client";

import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { useEffect } from "react";
import { NotificationExperience } from "@/features/notifications/notification-experience";

export function NotificationPanel({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") onOpenChange(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [onOpenChange, open]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.button
            className="fixed inset-0 z-40 bg-black/20"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => onOpenChange(false)}
            aria-label="Close notifications"
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Notification center"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="bg-card fixed inset-y-0 right-0 z-50 flex w-full max-w-[28rem] flex-col border-l shadow-2xl"
          >
            <button
              className="text-muted-foreground hover:bg-muted absolute top-3 right-3 z-10 rounded-lg p-2"
              onClick={() => onOpenChange(false)}
              aria-label="Close notification center"
            >
              <X className="size-4" />
            </button>
            <NotificationExperience compact onNavigate={() => onOpenChange(false)} />
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
