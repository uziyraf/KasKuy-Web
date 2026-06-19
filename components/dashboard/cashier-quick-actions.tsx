import Link from "next/link";
import {
  ShoppingBasket,
  Fuel,
  Smartphone,
  CirclePlus,
  CircleMinus,
  ArrowLeftRight,
  LayoutGrid,
  type LucideIcon,
} from "lucide-react";
import DashboardCard from "./dashboard-card";

type QuickAction = {
  title: string;
  description: string;
  icon: LucideIcon;
  href: string;
  color: string;
};

const actions: QuickAction[] = [
  {
    title: "Toko Barang",
    description: "Penjualan retail umum",
    icon: ShoppingBasket,
    href: "/kasir?mode=barang",
    color: "text-primary",
  },
  {
    title: "Bensin",
    description: "Penjualan dan stok BBM",
    icon: Fuel,
    href: "/kasir?mode=bensin",
    color: "text-secondary",
  },
  {
    title: "Top Up & Transfer",
    description: "Layanan keuangan dan PPOB",
    icon: Smartphone,
    href: "/kasir?mode=jasa",
    color: "text-tertiary",
  },
  {
    title: "Catat Pemasukan",
    description: "Input pendapatan manual",
    icon: CirclePlus,
    href: "/keuangan?aksi=pemasukan",
    color: "text-primary",
  },
  {
    title: "Catat Pengeluaran",
    description: "Input biaya operasional",
    icon: CircleMinus,
    href: "/keuangan?aksi=pengeluaran",
    color: "text-secondary",
  },
  {
    title: "Pindah Dana",
    description: "Transfer antar rekening atau kas",
    icon: ArrowLeftRight,
    href: "/keuangan?aksi=pindah-dana",
    color: "text-tertiary",
  },
];

export default function CashierQuickActions() {
  return (
    <DashboardCard>
      <div className="mb-5 flex items-center gap-3 lg:mb-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-container/20">
          <LayoutGrid className="h-5 w-5 text-primary" aria-hidden="true" />
        </div>
        <h2 className="text-xl font-semibold text-on-surface lg:text-2xl">
          Kasir Terpadu
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 2xl:grid-cols-3">
        {actions.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex min-h-28 items-center gap-4 rounded-[1.5rem] bg-surface-container-low p-4 transition hover:-translate-y-0.5 hover:bg-surface-container focus-visible:ring-2 focus-visible:ring-primary"
          >
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white shadow-sm">
              <item.icon className={`h-6 w-6 ${item.color}`} aria-hidden="true" />
            </div>
            <div>
              <span className="block text-sm font-semibold text-on-surface">
                {item.title}
              </span>
              <span className="block text-xs text-on-surface-variant">
                {item.description}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </DashboardCard>
  );
}
