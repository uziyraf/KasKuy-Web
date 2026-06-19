import Link from "next/link";
import { WalletCards, TrendingUp } from "lucide-react";
import { dashboardData } from "@/lib/data/dashboard";
import { formatCurrency } from "@/lib/formatters/currency";
import DashboardCard from "./dashboard-card";
import MiniSparkline from "./mini-sparkline";

export default function FinanceOverviewCard() {
  const { cashAvailable, assetValue, sparklineData, growthPercentage } =
    dashboardData;

  return (
    <DashboardCard>
      <div className="mb-5 flex items-center gap-3 lg:mb-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-container/20">
          <WalletCards className="h-5 w-5 text-primary" aria-hidden="true" />
        </div>
        <h2 className="text-xl font-semibold text-on-surface lg:text-2xl">
          Aset & Keuangan
        </h2>
      </div>

      <div className="space-y-4">
        <div className="overflow-hidden rounded-[1.5rem] bg-surface-container-low p-5 lg:p-6">
          <span className="block text-xs font-medium text-on-surface-variant">
            Total Uang Tersedia
          </span>
          <span className="mt-1 block text-xl font-bold text-primary lg:text-2xl">
            {formatCurrency(cashAvailable)}
          </span>
          <div className="mt-2">
            <MiniSparkline
              values={sparklineData}
              label="Grafik tren saldo 14 hari terakhir"
            />
          </div>
        </div>

        <div className="overflow-hidden rounded-[1.5rem] bg-surface-container-low p-5 lg:p-6">
          <span className="block text-xs font-medium text-on-surface-variant">
            Estimasi Nilai Aset
          </span>
          <span className="mt-1 block text-xl font-bold text-tertiary lg:text-2xl">
            {formatCurrency(assetValue)}
          </span>
          <div className="mt-2">
            <MiniSparkline
              values={sparklineData}
              label="Grafik tren aset 14 hari terakhir"
            />
          </div>
        </div>

        <div className="rounded-2xl bg-primary-container/10 p-4 lg:p-5">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" aria-hidden="true" />
            <span className="text-sm font-semibold text-primary">
              Peningkatan {growthPercentage}% dari bulan lalu
            </span>
          </div>
          <Link
            href="/keuangan"
            className="mt-2 inline-flex text-sm font-medium text-primary underline-offset-2 hover:underline focus-visible:ring-2 focus-visible:ring-primary"
          >
            Lihat Detail
          </Link>
        </div>
      </div>
    </DashboardCard>
  );
}
