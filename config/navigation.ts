import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  WalletCards,
  Sparkles,
  Settings,
  type LucideIcon,
} from "lucide-react";

export type NavigationItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  match?: "exact" | "prefix";
};

export const mainNavigation: NavigationItem[] = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    match: "exact",
  },
  {
    label: "Kasir Terpadu",
    href: "/kasir",
    icon: ShoppingCart,
    match: "prefix",
  },
  {
    label: "Manajemen Toko",
    href: "/manajemen-toko",
    icon: Package,
    match: "prefix",
  },
  {
    label: "Aset & Keuangan",
    href: "/keuangan",
    icon: WalletCards,
    match: "prefix",
  },
  {
    label: "Wawasan AI",
    href: "/wawasan-ai",
    icon: Sparkles,
    match: "prefix",
  },
];

export const secondaryNavigation: NavigationItem[] = [
  {
    label: "Pengaturan",
    href: "/pengaturan",
    icon: Settings,
    match: "prefix",
  },
];
