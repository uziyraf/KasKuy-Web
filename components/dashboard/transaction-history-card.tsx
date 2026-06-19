import {
  ShoppingCart,
  Fuel,
  Smartphone,
} from "lucide-react";
import { dashboardData } from "@/lib/data/dashboard";
import { formatCurrency } from "@/lib/formatters/currency";
import DashboardCard from "./dashboard-card";

export default function TransactionHistoryCard() {
  const { transactions, totalToko, totalBensin, totalTopup } = dashboardData;

  return (
    <DashboardCard>
      <div className="mb-5 lg:mb-6">
        <h2 className="text-xl font-semibold text-on-surface lg:text-2xl">
          Histori Transaksi Terbaru
        </h2>
        <p className="mt-1 text-sm text-on-surface-variant lg:text-base">
          Ringkasan transaksi terbaru dari seluruh layanan.
        </p>
      </div>

      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3 lg:mb-6">
        <div className="rounded-2xl bg-surface-container-low p-4">
          <ShoppingCart className="mb-2 h-4 w-4 text-primary" aria-hidden="true" />
          <span className="block text-xs font-medium text-on-surface-variant">
            TOTAL TOKO
          </span>
          <span className="block mt-1 text-sm font-bold text-primary lg:text-base">
            {formatCurrency(totalToko)}
          </span>
        </div>
        <div className="rounded-2xl bg-surface-container-low p-4">
          <Fuel className="mb-2 h-4 w-4 text-secondary" aria-hidden="true" />
          <span className="block text-xs font-medium text-on-surface-variant">
            TOTAL BENSIN
          </span>
          <span className="block mt-1 text-sm font-bold text-secondary lg:text-base">
            {formatCurrency(totalBensin)}
          </span>
        </div>
        <div className="rounded-2xl bg-surface-container-low p-4">
          <Smartphone className="mb-2 h-4 w-4 text-tertiary" aria-hidden="true" />
          <span className="block text-xs font-medium text-on-surface-variant">
            TOTAL TOP UP & TRANSFER
          </span>
          <span className="block mt-1 text-sm font-bold text-tertiary lg:text-base">
            {formatCurrency(totalTopup)}
          </span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[400px]">
          <thead>
            <tr className="text-left text-sm text-on-surface-variant">
              <th className="pb-3 pr-4 font-medium">Tanggal</th>
              <th className="pb-3 pr-4 font-medium">Layanan</th>
              <th className="pb-3 pr-4 text-right font-medium">Nominal</th>
              <th className="pb-3 text-right font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((tx) => (
              <tr
                key={tx.id}
                className="border-t border-outline-variant/20 text-sm"
              >
                <td className="py-3 pr-4 text-on-surface">{tx.date}</td>
                <td className="py-3 pr-4">
                  <span className="inline-block rounded-full bg-surface-container-low px-3 py-1 text-xs font-medium text-on-surface-variant">
                    {tx.service}
                  </span>
                </td>
                <td className="py-3 pr-4 text-right font-medium text-on-surface">
                  {formatCurrency(tx.amount)}
                </td>
                <td className="py-3 text-right">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-tertiary">
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-tertiary"
                      aria-hidden="true"
                    />
                    Sukses
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardCard>
  );
}
