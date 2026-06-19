"use client";

import { TrendingUp, TrendingDown } from "lucide-react";
import { formatCurrency, formatCompactCurrency } from "@/lib/formatters/currency";
import type { InventoryProduct } from "@/lib/data/inventory";

type Props = {
  products: InventoryProduct[];
};

export default function PriceOptimizationCard({ products }: Props) {
  const active = products.filter((p) => p.isActive && p.stock > 0);

  const totalRevenue = active.reduce(
    (s, p) => s + p.sellingPrice * p.salesLast30Days,
    0,
  );
  const totalCost = active.reduce(
    (s, p) => s + p.purchasePrice * p.salesLast30Days,
    0,
  );

  const averageMargin =
    totalRevenue > 0
      ? ((totalRevenue - totalCost) / totalRevenue) * 100
      : null;

  const negativeMargin = active.filter(
    (p) => p.sellingPrice < p.purchasePrice,
  );

  const hasData = active.some((p) => p.salesLast30Days > 0);

  return (
    <section className="rounded-2xl border border-slate-200/50 bg-white p-5 shadow-[0_4px_20px_rgba(100,116,139,0.06)] sm:p-6">
      <div className="flex items-start gap-3">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-100">
          <TrendingUp className="h-4 w-4 text-blue-700" aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-base font-semibold text-on-surface">
            Optimasi Harga
          </h3>

          {!hasData ? (
            <p className="mt-2 text-sm text-on-surface-variant">
              Data transaksi belum cukup untuk menghitung perubahan margin.
            </p>
          ) : (
            <>
              {averageMargin !== null && (
                <>
                  <p className="mt-2 text-sm text-on-surface">
                    Margin keuntungan rata-rata sebesar{" "}
                    <strong
                      className={
                        averageMargin >= 0 ? "text-green-700" : "text-red-700"
                      }
                    >
                      {averageMargin.toFixed(1)}%
                    </strong>{" "}
                    dari total penjualan{" "}
                    <strong className="text-teal-700">
                      {formatCompactCurrency(totalRevenue)}
                    </strong>
                    .
                  </p>

                  <div className="mt-3 grid grid-cols-2 gap-3">
                    <div className="rounded-xl bg-green-50 p-3">
                      <p className="text-xs text-green-700">Total Pendapatan</p>
                      <p className="mt-0.5 text-sm font-semibold text-green-800 tabular-nums">
                        {formatCurrency(totalRevenue)}
                      </p>
                    </div>
                    <div className="rounded-xl bg-amber-50 p-3">
                      <p className="text-xs text-amber-700">Total Modal</p>
                      <p className="mt-0.5 text-sm font-semibold text-amber-800 tabular-nums">
                        {formatCurrency(totalCost)}
                      </p>
                    </div>
                  </div>
                </>
              )}

              {negativeMargin.length > 0 && (
                <p className="mt-3 flex items-center gap-1.5 text-sm text-red-600">
                  <TrendingDown className="h-4 w-4" aria-hidden="true" />
                  {negativeMargin.length} produk dijual di bawah harga beli.
                </p>
              )}

              {averageMargin !== null && (
                <button
                  type="button"
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-100 px-4 py-2 text-sm font-medium text-blue-900 transition hover:bg-blue-200 focus-visible:ring-2 focus-visible:ring-blue-600"
                  onClick={() =>
                    alert(
                      "Fitur rekomendasi harga akan tersedia pada pembaruan berikutnya.",
                    )
                  }
                >
                  Lihat Rekomendasi Harga
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
