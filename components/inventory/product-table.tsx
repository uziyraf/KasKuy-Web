"use client";

import { useMemo } from "react";
import { Package, Pencil, Trash2, ChevronLeft, ChevronRight } from "lucide-react";
import { formatCurrency } from "@/lib/formatters/currency";
import type { InventoryProduct } from "@/lib/data/inventory";

type StockStatus = "safe" | "low" | "out";

const stockStatusConfig: Record<StockStatus, { label: string; textClass: string; barClass: string }> = {
  safe: { label: "Stok Aman", textClass: "text-green-800", barClass: "bg-green-700" },
  low: { label: "Stok Rendah", textClass: "text-amber-700", barClass: "bg-amber-600" },
  out: { label: "Stok Habis", textClass: "text-red-700", barClass: "bg-red-700" },
};

function getStockStatus(stock: number, minimumStock: number): StockStatus {
  if (stock <= 0) return "out";
  if (stock <= minimumStock) return "low";
  return "safe";
}

function getStockPercentage(stock: number, minimumStock: number): number {
  const target = Math.max(minimumStock * 3, 1);
  return Math.min((stock / target) * 100, 100);
}

function formatRowNumber(value: number): string {
  return value.toString().padStart(2, "0");
}

type Props = {
  products: InventoryProduct[];
  page: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  onView: (product: InventoryProduct) => void;
  onEdit: (product: InventoryProduct) => void;
  onDelete: (product: InventoryProduct) => void;
};

export default function ProductTable({
  products,
  page,
  pageSize,
  totalItems,
  onPageChange,
  onView,
  onEdit,
  onDelete,
}: Props) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  const startItem = totalItems === 0 ? 0 : (page - 1) * pageSize + 1;
  const endItem = Math.min(page * pageSize, totalItems);

  return (
    <section className="overflow-hidden rounded-2xl bg-white shadow-[0_4px_20px_rgba(100,116,139,0.06)]">
      {/* Desktop table */}
      <div className="hidden md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px]">
            <caption className="sr-only">
              Daftar barang inventaris toko
            </caption>
            <thead>
              <tr className="bg-blue-50/50 text-xs font-bold uppercase tracking-wide text-zinc-700">
                <th className="px-4 py-3.5 text-left">NO</th>
                <th className="px-4 py-3.5 text-left">ID BARANG</th>
                <th className="px-4 py-3.5 text-left">NAMA BARANG</th>
                <th className="px-4 py-3.5 text-left">KATEGORI</th>
                <th className="px-4 py-3.5 text-left">STOK</th>
                <th className="px-4 py-3.5 text-right">HARGA BELI</th>
                <th className="px-4 py-3.5 text-right">HARGA JUAL</th>
                <th className="px-4 py-3.5 text-center">AKSI</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product, idx) => (
                <ProductRow
                  key={product.id}
                  product={product}
                  rowNumber={(page - 1) * pageSize + idx + 1}
                  onView={() => onView(product)}
                  onEdit={() => onEdit(product)}
                  onDelete={() => onDelete(product)}
                />
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile cards */}
      <div className="space-y-3 p-4 md:hidden">
        {products.map((product, idx) => (
          <MobileProductCard
            key={product.id}
            product={product}
            rowNumber={(page - 1) * pageSize + idx + 1}
            onView={() => onView(product)}
            onEdit={() => onEdit(product)}
            onDelete={() => onDelete(product)}
          />
        ))}
      </div>

      {/* Pagination */}
      {totalItems > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-outline-variant/20 px-4 py-3.5">
          <p className="text-sm text-on-surface-variant tabular-nums">
            Menampilkan {startItem}–{endItem} dari {totalItems} produk
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onPageChange(page - 1)}
              disabled={page <= 1}
              className="inline-flex items-center gap-1 rounded-xl px-3 py-2 text-sm font-medium text-on-surface transition hover:bg-surface-container-low disabled:pointer-events-none disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              Sebelumnya
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter((num) => {
                if (totalPages <= 7) return true;
                if (num === 1 || num === totalPages) return true;
                if (num >= page - 1 && num <= page + 1) return true;
                return false;
              })
              .map((num, idx, arr) => {
                const showEllipsis = idx > 0 && num - arr[idx - 1] > 1;
                return (
                  <span key={num} className="flex items-center">
                    {showEllipsis && (
                      <span className="px-1 text-sm text-on-surface-variant">
                        ...
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => onPageChange(num)}
                      aria-current={num === page ? "page" : undefined}
                      className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm font-medium transition ${
                        num === page
                          ? "bg-teal-700 text-white"
                          : "text-on-surface hover:bg-surface-container-low"
                      }`}
                    >
                      {num}
                    </button>
                  </span>
                );
              })}

            <button
              type="button"
              onClick={() => onPageChange(page + 1)}
              disabled={page >= totalPages}
              className="inline-flex items-center gap-1 rounded-xl px-3 py-2 text-sm font-medium text-on-surface transition hover:bg-surface-container-low disabled:pointer-events-none disabled:opacity-40"
            >
              Berikutnya
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

function ProductRow({
  product,
  rowNumber,
  onView,
  onEdit,
  onDelete,
}: {
  product: InventoryProduct;
  rowNumber: number;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const status = getStockStatus(product.stock, product.minimumStock);
  const config = stockStatusConfig[status];
  const stockPct = useMemo(
    () => getStockPercentage(product.stock, product.minimumStock),
    [product.stock, product.minimumStock],
  );

  const marginWarning =
    product.sellingPrice < product.purchasePrice;

  const categoryColors: Record<string, string> = useMemo(
    () => ({
      Makanan: "bg-amber-100 text-amber-900",
      Sembako: "bg-green-100 text-green-800",
      Minuman: "bg-blue-100 text-blue-800",
      "Rumah Tangga": "bg-purple-100 text-purple-800",
      BBM: "bg-red-100 text-red-800",
    }),
    [],
  );

  return (
    <tr className="border-b border-outline-variant/10 transition hover:bg-surface-container-low">
      <td className="px-4 py-3 tabular-nums text-sm text-on-surface-variant">
        {formatRowNumber(rowNumber)}
      </td>
      <td className="px-4 py-3">
        <span className="whitespace-nowrap font-semibold text-teal-700 tabular-nums">
          {product.sku}
        </span>
      </td>
      <td className="px-4 py-3">
        <button
          type="button"
          onClick={onView}
          className="flex min-w-0 items-center gap-3 text-left"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-container-low">
            <Package className="h-5 w-5 text-on-surface-variant" aria-hidden="true" />
          </div>
          <span className="line-clamp-2 text-sm font-medium text-on-surface hover:text-teal-700 transition-colors">
            {product.name}
          </span>
        </button>
      </td>
      <td className="px-4 py-3">
        <span
          className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
            categoryColors[product.categoryName] ?? "bg-slate-100 text-slate-700"
          }`}
        >
          {product.categoryName}
        </span>
      </td>
      <td className="px-4 py-3">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-on-surface tabular-nums">
              {product.stock}
            </span>
            <span className="text-xs text-on-surface-variant">
              {product.unit}
            </span>
            <span className={`text-[11px] font-medium ${config.textClass}`}>
              {config.label}
            </span>
          </div>
          <div
            className="h-1.5 w-16 overflow-hidden rounded-full bg-blue-100"
            role="progressbar"
            aria-valuenow={Math.round(stockPct)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Kondisi stok ${product.name}`}
          >
            <div
              className={`h-full rounded-full ${config.barClass}`}
              style={{ width: `${stockPct}%` }}
            />
          </div>
        </div>
      </td>
      <td className="px-4 py-3 text-right">
        <span className="whitespace-nowrap tabular-nums text-sm text-on-surface">
          {formatCurrency(product.purchasePrice)}
        </span>
      </td>
      <td className="px-4 py-3 text-right">
        <span
          className={`whitespace-nowrap text-sm font-semibold tabular-nums ${
            marginWarning ? "text-red-600" : "text-slate-900"
          }`}
        >
          {formatCurrency(product.sellingPrice)}
        </span>
        {marginWarning && (
          <p className="text-[10px] text-red-600">
            Harga jual di bawah harga beli
          </p>
        )}
      </td>
      <td className="px-4 py-3 text-center">
        <div className="flex items-center justify-center gap-1">
          <button
            type="button"
            onClick={onEdit}
            aria-label={`Edit ${product.name}`}
            className="inline-flex items-center justify-center rounded-lg p-1.5 text-on-surface-variant transition hover:bg-surface-container-low focus-visible:ring-2 focus-visible:ring-teal-600"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onDelete}
            aria-label={`Hapus ${product.name}`}
            className="inline-flex items-center justify-center rounded-lg p-1.5 text-on-surface-variant transition hover:bg-red-50 hover:text-red-600 focus-visible:ring-2 focus-visible:ring-teal-600"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </td>
    </tr>
  );
}

function MobileProductCard({
  product,
  rowNumber,
  onView,
  onEdit,
  onDelete,
}: {
  product: InventoryProduct;
  rowNumber: number;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const status = getStockStatus(product.stock, product.minimumStock);
  const config = stockStatusConfig[status];
  const stockPct = useMemo(
    () => getStockPercentage(product.stock, product.minimumStock),
    [product.stock, product.minimumStock],
  );

  const marginWarning =
    product.sellingPrice < product.purchasePrice;

  const categoryColors: Record<string, string> = useMemo(
    () => ({
      Makanan: "bg-amber-100 text-amber-900",
      Sembako: "bg-green-100 text-green-800",
      Minuman: "bg-blue-100 text-blue-800",
      "Rumah Tangga": "bg-purple-100 text-purple-800",
      BBM: "bg-red-100 text-red-800",
    }),
    [],
  );

  return (
    <div className="rounded-2xl bg-surface-container-low p-4">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white">
            <Package className="h-5 w-5 text-on-surface-variant" aria-hidden="true" />
          </div>
          <button type="button" onClick={onView} className="text-left">
            <p className="font-medium text-on-surface hover:text-teal-700 transition-colors">
              {product.name}
            </p>
            <p className="text-xs text-teal-700 font-semibold tabular-nums">
              {product.sku}
            </p>
          </button>
        </div>
        <div className="flex gap-1">
          <button
            type="button"
            onClick={onEdit}
            aria-label={`Edit ${product.name}`}
            className="inline-flex items-center justify-center rounded-lg p-1.5 text-on-surface-variant transition hover:bg-white focus-visible:ring-2 focus-visible:ring-teal-600"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onDelete}
            aria-label={`Hapus ${product.name}`}
            className="inline-flex items-center justify-center rounded-lg p-1.5 text-on-surface-variant transition hover:bg-red-50 hover:text-red-600 focus-visible:ring-2 focus-visible:ring-teal-600"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
        <div>
          <span className="text-xs text-on-surface-variant">Kategori</span>
          <p>
            <span
              className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-medium ${
                categoryColors[product.categoryName] ?? "bg-slate-100 text-slate-700"
              }`}
            >
              {product.categoryName}
            </span>
          </p>
        </div>
        <div>
          <span className="text-xs text-on-surface-variant">#</span>
          <p className="tabular-nums text-on-surface-variant">
            {formatRowNumber(rowNumber)}
          </p>
        </div>
        <div>
          <span className="text-xs text-on-surface-variant">Stok</span>
          <p className="tabular-nums font-medium text-on-surface">
            {product.stock} {product.unit}
          </p>
          <div
            className="mt-1 h-1.5 w-16 overflow-hidden rounded-full bg-blue-100"
            role="progressbar"
            aria-valuenow={Math.round(stockPct)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Kondisi stok ${product.name}`}
          >
            <div
              className={`h-full rounded-full ${config.barClass}`}
              style={{ width: `${stockPct}%` }}
            />
          </div>
          <span className={`text-[10px] font-medium ${config.textClass}`}>
            {config.label}
          </span>
        </div>
        <div>
          <span className="text-xs text-on-surface-variant">Harga Beli</span>
          <p className="tabular-nums text-on-surface">
            {formatCurrency(product.purchasePrice)}
          </p>
        </div>
        <div>
          <span className="text-xs text-on-surface-variant">Harga Jual</span>
          <p
            className={`tabular-nums font-semibold ${
              marginWarning ? "text-red-600" : "text-slate-900"
            }`}
          >
            {formatCurrency(product.sellingPrice)}
          </p>
          {marginWarning && (
            <p className="text-[10px] text-red-600">
              Harga jual di bawah harga beli
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
