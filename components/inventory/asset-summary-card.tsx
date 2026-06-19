"use client";

import { TrendingUp, TrendingDown, Plus, ArrowRight } from "lucide-react";
import { formatCurrency } from "@/lib/formatters/currency";

type Props = {
  totalAssetValue: number;
  previousAssetValue: number | null;
  productCount: number;
  onAddProduct: () => void;
};

export default function AssetSummaryCard({
  totalAssetValue,
  previousAssetValue,
  productCount,
  onAddProduct,
}: Props) {
  const growth =
    previousAssetValue != null && previousAssetValue > 0
      ? ((totalAssetValue - previousAssetValue) / previousAssetValue) * 100
      : null;

  return (
    <section className="rounded-2xl bg-white p-5 shadow-[0_4px_20px_rgba(100,116,139,0.06)] sm:p-8">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-on-surface-variant">
            Total Nilai Aset Barang Saat Ini
          </p>
          <p className="mt-1 text-3xl font-bold text-on-surface tabular-nums sm:text-4xl lg:text-5xl">
            {formatCurrency(totalAssetValue)}
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-2">
            {growth !== null ? (
              <span
                className={`inline-flex items-center gap-1 text-sm font-medium tabular-nums ${
                  growth >= 0 ? "text-green-700" : "text-red-700"
                }`}
              >
                {growth >= 0 ? (
                  <TrendingUp className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <TrendingDown className="h-4 w-4" aria-hidden="true" />
                )}
                {growth >= 0 ? "+" : ""}
                {growth.toFixed(1)}% dibanding bulan lalu
              </span>
            ) : (
              <span className="text-sm text-on-surface-variant">
                Belum ada data pembanding
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <div className="rounded-xl bg-surface-container-low px-4 py-2.5 text-center sm:text-left">
            <p className="text-xs text-on-surface-variant">Total Produk</p>
            <p className="text-lg font-bold text-on-surface tabular-nums">
              {productCount}
            </p>
          </div>
          <button
            type="button"
            onClick={onAddProduct}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 focus-visible:ring-2 focus-visible:ring-teal-600"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Tambah Barang
          </button>
        </div>
      </div>

      {growth === null && previousAssetValue === null && (
        <div className="mt-4 flex items-start gap-2 rounded-xl bg-blue-50 p-4 text-sm text-on-surface-variant">
          <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <p>
            Data perbandingan periode sebelumnya akan tersedia setelah
            minimal satu bulan pencatatan stok dan penjualan.
          </p>
        </div>
      )}
    </section>
  );
}
