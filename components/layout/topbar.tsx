"use client";

import { Search, Bell, CircleHelp, Menu } from "lucide-react";

type TopbarProps = {
  onOpenSidebar: () => void;
  cashierName: string;
  cashierCode: string;
};

export default function Topbar({ onOpenSidebar, cashierName, cashierCode }: TopbarProps) {
  return (
    <header className="sticky top-0 z-10 flex h-16 items-center justify-between bg-surface px-4 shadow-card lg:px-10">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label="Buka menu navigasi"
          className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-surface-container-low focus-visible:ring-2 focus-visible:ring-primary lg:hidden"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="relative">
          <Search
            className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-on-surface-variant"
            aria-hidden="true"
          />
          <label htmlFor="topbar-search" className="sr-only">
            Cari data Kaskuy
          </label>
          <input
            id="topbar-search"
            type="search"
            placeholder="Cari data Kaskuy..."
            className="h-10 w-[256px] rounded-full bg-surface-container-low pl-10 pr-4 text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label="Notifikasi"
          title="Notifikasi"
          className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-surface-container-low focus-visible:ring-2 focus-visible:ring-primary"
        >
          <Bell className="h-5 w-5 text-on-surface-variant" aria-hidden="true" />
        </button>

        <button
          type="button"
          aria-label="Bantuan"
          title="Bantuan"
          className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-surface-container-low focus-visible:ring-2 focus-visible:ring-primary"
        >
          <CircleHelp className="h-5 w-5 text-on-surface-variant" aria-hidden="true" />
        </button>

        <div className="flex items-center gap-3">
          <span className="hidden text-sm font-medium text-on-surface md:inline">
            {cashierName}
          </span>
          <span className="hidden text-xs text-on-surface-variant md:inline">
            {cashierCode}
          </span>
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-container text-xs font-bold text-on-primary-container">
            {cashierName
              .split(" ")
              .map((n) => n[0])
              .join("")
              .toUpperCase()
              .slice(0, 2)}
          </div>
        </div>
      </div>
    </header>
  );
}
