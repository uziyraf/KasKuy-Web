"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingCart, LogOut, X } from "lucide-react";
import { mainNavigation, secondaryNavigation } from "@/config/navigation";

type SidebarProps = {
  variant: "mobile" | "desktop";
  isOpen?: boolean;
  onClose?: () => void;
};

function SidebarContent({ onItemClick }: { onItemClick?: () => void }) {
  const pathname = usePathname();

  const isActive = (href: string, match?: "exact" | "prefix") => {
    if (match === "exact") return pathname === href;
    if (match === "prefix") return pathname.startsWith(href);
    return pathname === href;
  };

  return (
    <>
      <div className="flex items-center justify-between px-6 pb-8 pt-6">
        <Link
          href="/dashboard"
          className="flex flex-col"
          onClick={onItemClick}
        >
          <span className="text-2xl font-bold leading-8 text-primary">
            Kaskuy Web
          </span>
          <span className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
            RETAIL MANAGEMENT
          </span>
        </Link>
        <button
          type="button"
          onClick={onItemClick}
          aria-label="Tutup menu navigasi"
          className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-surface-container-low focus-visible:ring-2 focus-visible:ring-primary"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <nav aria-label="Navigasi utama" className="flex-1 space-y-1 px-3">
        {mainNavigation.map((item) => {
          const active = isActive(item.href, item.match);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onItemClick}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-4 rounded-[1.5rem] px-4 py-3 text-sm font-medium transition-colors duration-200 ${
                active
                  ? "bg-primary-container font-bold text-on-primary-container"
                  : "text-on-surface-variant hover:bg-surface-container-low"
              }`}
            >
              <item.icon className="h-5 w-5 shrink-0" aria-hidden="true" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-1 border-t border-outline-variant/30 px-3 py-4">
        <Link
          href="/kasir"
          onClick={onItemClick}
          className="flex w-full items-center justify-center gap-3 rounded-[1.5rem] bg-primary py-3 font-bold text-on-primary shadow transition-shadow duration-200 hover:shadow-popover"
        >
          <ShoppingCart className="h-5 w-5" aria-hidden="true" />
          Buka Kasir
        </Link>

        {secondaryNavigation.map((item) => {
          const active = isActive(item.href, item.match);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onItemClick}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-4 rounded-[1.5rem] px-4 py-3 text-sm font-medium transition-colors duration-200 ${
                active
                  ? "bg-primary-container font-bold text-on-primary-container"
                  : "text-on-surface-variant hover:bg-surface-container-low"
              }`}
            >
              <item.icon className="h-5 w-5 shrink-0" aria-hidden="true" />
              {item.label}
            </Link>
          );
        })}

        <Link
          href="/logout"
          className="flex w-full items-center gap-4 rounded-[1.5rem] px-4 py-3 text-sm font-medium text-error transition-colors duration-200 hover:bg-error-container"
        >
          <LogOut className="h-5 w-5 shrink-0" aria-hidden="true" />
          Keluar
        </Link>
      </div>
    </>
  );
}

export default function Sidebar({ variant, isOpen, onClose }: SidebarProps) {
  if (variant === "mobile") {
    return (
      <>
        {isOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[1px] lg:hidden"
            onClick={onClose}
            aria-hidden="true"
          />
        )}
        <aside
          className={`fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col bg-surface-container-lowest shadow-card transition-transform duration-300 ease-in-out lg:hidden ${
            isOpen ? "translate-x-0" : "-translate-x-full"
          }`}
          aria-label="Navigasi"
        >
          <SidebarContent onItemClick={onClose} />
        </aside>
      </>
    );
  }

  return (
    <aside className="fixed inset-y-0 left-0 z-10 hidden w-[280px] flex-col bg-surface-container-lowest shadow-card lg:flex">
      <SidebarContent />
    </aside>
  );
}
