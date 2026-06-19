"use client";

import { X, Package } from "lucide-react";
import { formatCurrency } from "@/lib/formatters/currency";
import type { InventoryProduct } from "@/lib/data/inventory";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: InventoryProduct;
};

export default function ProductDetailDialog({
  open,
  onOpenChange,
  product,
}: Props) {
  if (!open) return null;

  const marginAmount = product.sellingPrice - product.purchasePrice;
  const marginPercentage =
    product.purchasePrice > 0
      ? (marginAmount / product.purchasePrice) * 100
      : null;
  const assetValue = product.stock * product.purchasePrice;

  const status =
    product.stock <= 0
      ? "Stok Habis"
      : product.stock <= product.minimumStock
        ? "Stok Rendah"
        : "Stok Aman";

  const statusColor =
    product.stock <= 0
      ? "text-red-700 bg-red-50"
      : product.stock <= product.minimumStock
        ? "text-amber-700 bg-amber-50"
        : "text-green-700 bg-green-50";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-[1px] p-4">
      <div className="flex w-[calc(100%-2rem)] max-w-md flex-col overflow-hidden rounded-3xl bg-white shadow-popover">
        {/* Header */}
        <header className="flex items-start gap-3 px-6 pt-6 pb-4 sm:px-8 sm:pt-8">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-400/20">
            <Package className="h-5 w-5 text-teal-700" aria-hidden="true" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-semibold text-on-surface">{product.name}</h2>
            <p className="text-sm text-on-surface-variant tabular-nums">
              {product.sku}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            aria-label="Tutup detail barang"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-on-surface-variant transition hover:bg-surface-container-low"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 pb-6 sm:px-8">
          <div className="space-y-4">
            {/* Status + Info Baris 1 */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-surface-container-low p-3">
                <p className="text-xs text-on-surface-variant">Status</p>
                <span
                  className={`mt-0.5 inline-block rounded-full px-2.5 py-0.5 text-[11px] font-medium ${statusColor}`}
                >
                  {status}
                </span>
              </div>
              <div className="rounded-xl bg-surface-container-low p-3">
                <p className="text-xs text-on-surface-variant">Aktif</p>
                <p className="mt-0.5 text-sm font-medium text-on-surface">
                  {product.isActive ? "Aktif" : "Nonaktif"}
                </p>
              </div>
            </div>

            {/* Info Baris 2 */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-surface-container-low p-3">
                <p className="text-xs text-on-surface-variant">Kategori</p>
                <p className="mt-0.5 text-sm font-medium text-on-surface">
                  {product.categoryName}
                </p>
              </div>
              <div className="rounded-xl bg-surface-container-low p-3">
                <p className="text-xs text-on-surface-variant">Satuan</p>
                <p className="mt-0.5 text-sm font-medium text-on-surface">
                  {product.unit}
                </p>
              </div>
            </div>

            {/* Stok */}
            <div className="rounded-xl bg-surface-container-low p-3">
              <p className="text-xs text-on-surface-variant">Stok Saat Ini</p>
              <p className="mt-0.5 text-lg font-bold text-on-surface tabular-nums">
                {product.stock} {product.unit}
              </p>
              <p className="text-xs text-on-surface-variant">
                Minimum stok: {product.minimumStock} {product.unit}
              </p>
            </div>

            {/* Harga */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-surface-container-low p-3">
                <p className="text-xs text-on-surface-variant">Harga Beli</p>
                <p className="mt-0.5 text-sm font-semibold text-on-surface tabular-nums">
                  {formatCurrency(product.purchasePrice)}
                </p>
              </div>
              <div className="rounded-xl bg-surface-container-low p-3">
                <p className="text-xs text-on-surface-variant">Harga Jual</p>
                <p className="mt-0.5 text-sm font-semibold text-on-surface tabular-nums">
                  {formatCurrency(product.sellingPrice)}
                </p>
              </div>
            </div>

            {/* Margin */}
            <div className="rounded-xl bg-surface-container-low p-3">
              <p className="text-xs text-on-surface-variant">Margin</p>
              <p
                className={`mt-0.5 text-sm font-semibold tabular-nums ${
                  marginAmount > 0
                    ? "text-green-700"
                    : marginAmount < 0
                      ? "text-red-700"
                      : "text-amber-700"
                }`}
              >
                {formatCurrency(marginAmount)}
                {marginPercentage !== null && (
                  <span className="ml-1.5 font-normal">({marginPercentage.toFixed(1)}%)</span>
                )}
              </p>
            </div>

            {/* Nilai Aset */}
            <div className="rounded-xl bg-teal-50 p-3">
              <p className="text-xs text-teal-700">Nilai Aset Produk</p>
              <p className="mt-0.5 text-lg font-bold text-teal-700 tabular-nums">
                {formatCurrency(assetValue)}
              </p>
            </div>

            {/* Penjualan */}
            <div className="rounded-xl bg-surface-container-low p-3">
              <p className="text-xs text-on-surface-variant">Penjualan 30 Hari Terakhir</p>
              <p className="mt-0.5 text-sm font-semibold text-on-surface tabular-nums">
                {product.salesLast30Days} {product.unit}
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="flex justify-end bg-blue-50/50 px-6 py-4 sm:px-8">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-on-surface transition hover:bg-surface-container-low"
          >
            Tutup
          </button>
        </footer>
      </div>
    </div>
  );
}
