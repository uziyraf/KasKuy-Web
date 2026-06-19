"use client";

import { useState } from "react";
import { Package, MoreVertical, Eye, Pencil, PackagePlus, PackageMinus, History, Ban } from "lucide-react";
import { formatCurrency } from "@/lib/formatters/currency";
import type { InventoryProduct } from "@/lib/data/inventory";

export type StockStatus = "safe" | "low" | "out";

export const stockStatusConfig = {
  safe: { label: "Stok Aman", className: "text-green-700 bg-green-50" },
  low: { label: "Stok Rendah", className: "text-amber-700 bg-amber-50" },
  out: { label: "Stok Habis", className: "text-red-700 bg-red-50" },
} as const;

export function getStockStatus(stock: number, minimumStock: number): StockStatus {
  if (stock <= 0) return "out";
  if (stock <= minimumStock) return "low";
  return "safe";
}

type Props = {
  products: InventoryProduct[];
};

export default function InventoryAssetTable({ products }: Props) {
  return (
    <>
      <div className="hidden md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <caption className="sr-only">Daftar inventaris barang</caption>
            <thead>
              <tr className="border-b border-outline-variant/20 text-left text-xs font-medium text-on-surface-variant">
                <th className="pb-3 pr-4 font-medium">Nama Barang</th>
                <th className="pb-3 pr-4 font-medium">Jumlah Stok</th>
                <th className="pb-3 pr-4 text-right font-medium">Harga Beli / Unit</th>
                <th className="pb-3 pr-4 text-right font-medium">Total Valuasi</th>
                <th className="pb-3 text-center font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <InventoryRow key={product.id} product={product} />
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="space-y-3 md:hidden">
        {products.map((product) => (
          <MobileInventoryCard key={product.id} product={product} />
        ))}
      </div>
    </>
  );
}

function InventoryRow({ product }: { product: InventoryProduct }) {
  const status = getStockStatus(product.stock, product.minimumStock);
  const config = stockStatusConfig[status];
  const [menuOpen, setMenuOpen] = useState(false);

  const valuation = product.purchasePrice * product.stock;

  return (
    <tr className="border-b border-outline-variant/10 transition hover:bg-surface-container-low">
      <td className="py-3 pr-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface-container-low">
            <Package className="h-5 w-5 text-on-surface-variant" aria-hidden="true" />
          </div>
          <div>
            <p className="font-medium text-on-surface">{product.name}</p>
            <p className="text-xs text-on-surface-variant tabular-nums">
              SKU: {product.sku}
            </p>
          </div>
        </div>
      </td>
      <td className="py-3 pr-4 whitespace-nowrap">
        <span className="tabular-nums font-medium text-on-surface">
          {product.stock}
        </span>{" "}
        <span className="text-on-surface-variant">{product.unit}</span>
        <span
          className={`ml-2 inline-block rounded-full px-2 py-0.5 text-[11px] font-medium ${config.className}`}
        >
          {config.label}
        </span>
      </td>
      <td className="py-3 pr-4 text-right tabular-nums text-on-surface whitespace-nowrap">
        {formatCurrency(product.purchasePrice)}
      </td>
      <td className="py-3 pr-4 text-right tabular-nums font-semibold text-teal-700 whitespace-nowrap">
        {formatCurrency(valuation)}
      </td>
      <td className="py-3 text-center relative">
        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={`Menu aksi ${product.name}`}
          className="inline-flex items-center justify-center rounded-lg p-1.5 text-on-surface-variant transition hover:bg-surface-container-low focus-visible:ring-2 focus-visible:ring-teal-600"
        >
          <MoreVertical className="h-4 w-4" aria-hidden="true" />
        </button>
        {menuOpen && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
            <div className="absolute right-0 z-20 mt-1 w-48 rounded-xl bg-white py-1 shadow-popover">
              <ActionMenuItems product={product} onClose={() => setMenuOpen(false)} />
            </div>
          </>
        )}
      </td>
    </tr>
  );
}

function MobileInventoryCard({ product }: { product: InventoryProduct }) {
  const status = getStockStatus(product.stock, product.minimumStock);
  const config = stockStatusConfig[status];
  const [menuOpen, setMenuOpen] = useState(false);

  const valuation = product.purchasePrice * product.stock;

  return (
    <div className="rounded-2xl bg-surface-container-low p-4">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white">
            <Package className="h-5 w-5 text-on-surface-variant" aria-hidden="true" />
          </div>
          <div>
            <p className="font-medium text-on-surface">{product.name}</p>
            <p className="text-xs text-on-surface-variant tabular-nums">
              SKU: {product.sku}
            </p>
          </div>
        </div>
        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={`Menu aksi ${product.name}`}
            className="inline-flex items-center justify-center rounded-lg p-1.5 text-on-surface-variant transition hover:bg-white focus-visible:ring-2 focus-visible:ring-teal-600"
          >
            <MoreVertical className="h-4 w-4" aria-hidden="true" />
          </button>
          {menuOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 z-20 mt-1 w-48 rounded-xl bg-white py-1 shadow-popover">
                <ActionMenuItems product={product} onClose={() => setMenuOpen(false)} />
              </div>
            </>
          )}
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
        <div>
          <span className="text-xs text-on-surface-variant">Stok</span>
          <p className="tabular-nums font-medium text-on-surface">
            {product.stock} {product.unit}
          </p>
        </div>
        <div>
          <span className="text-xs text-on-surface-variant">Harga Beli</span>
          <p className="tabular-nums text-on-surface">
            {formatCurrency(product.purchasePrice)}
          </p>
        </div>
        <div className="col-span-2">
          <span className="text-xs text-on-surface-variant">Total Valuasi</span>
          <p className="tabular-nums font-semibold text-teal-700">
            {formatCurrency(valuation)}
          </p>
        </div>
      </div>

      <div className="mt-2">
        <span
          className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-medium ${config.className}`}
        >
          {config.label}
        </span>
      </div>
    </div>
  );
}

function ActionMenuItems({ product, onClose }: { product: InventoryProduct; onClose: () => void }) {
  const actions = [
    { icon: Eye, label: "Lihat Detail", onClick: () => { void product; } },
    { icon: Pencil, label: "Edit Produk", onClick: () => { void product; } },
    { icon: PackagePlus, label: "Stok Masuk", onClick: () => { void product; } },
    { icon: PackageMinus, label: "Stok Keluar", onClick: () => { void product; } },
    { icon: History, label: "Riwayat Stok", onClick: () => { void product; } },
    { icon: Ban, label: "Nonaktifkan Produk", onClick: () => { void product; } },
  ];

  return (
    <>
      {actions.map((action) => (
        <button
          key={action.label}
          type="button"
          onClick={() => { action.onClick(); onClose(); }}
          className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-on-surface transition hover:bg-surface-container-low"
        >
          <action.icon className="h-4 w-4 text-on-surface-variant" aria-hidden="true" />
          {action.label}
        </button>
      ))}
    </>
  );
}
