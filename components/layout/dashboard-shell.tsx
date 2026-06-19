"use client";

import { useState, useEffect, useCallback } from "react";
import Sidebar from "./sidebar";
import Topbar from "./topbar";

export default function DashboardShell({
  children,
  cashierName,
  cashierCode,
}: {
  children: React.ReactNode;
  cashierName: string;
  cashierCode: string;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const closeSidebar = useCallback(() => setSidebarOpen(false), []);
  const openSidebar = useCallback(() => setSidebarOpen(true), []);

  useEffect(() => {
    if (sidebarOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [sidebarOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && sidebarOpen) {
        closeSidebar();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [sidebarOpen, closeSidebar]);

  return (
    <div className="min-h-dvh bg-surface">
      <Sidebar variant="mobile" isOpen={sidebarOpen} onClose={closeSidebar} />
      <Sidebar variant="desktop" />

      <div className="min-h-dvh lg:pl-[280px]">
        <Topbar onOpenSidebar={openSidebar} cashierName={cashierName} cashierCode={cashierCode} />

        <main className="min-h-[calc(100dvh-4rem)] px-4 py-6 md:px-6 md:py-8 lg:px-10">
          {children}
        </main>
      </div>
    </div>
  );
}
