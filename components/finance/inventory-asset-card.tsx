import { Package } from "lucide-react";
import { formatCurrency } from "@/lib/formatters/currency";
import { dummyProducts, getStockHealth } from "@/lib/data/inventory";

export default function InventoryAssetCard() {
  const health = getStockHealth(dummyProducts);

  return (
    <section className="rounded-3xl bg-surface-container-lowest p-5 shadow-card sm:p-8">
      <h3 className="text-base font-semibold text-on-surface">
        Total Nilai Aset Barang
      </h3>
      <p className="text-sm text-on-surface-variant">
        Valuasi fisik stok barang toko
      </p>

      <div className="mt-4 rounded-2xl bg-surface-container-low p-4">
        <p className="text-xs font-medium text-on-surface-variant">
          TOTAL HARGA BELI
        </p>
        <p className="mt-1 text-xl font-bold text-primary tabular-nums leading-tight">
          {formatCurrency(
            dummyProducts
              .filter((p) => p.isActive)
              .reduce((s, p) => s + p.purchasePrice * p.stock, 0),
          )}
        </p>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-surface-container-low p-3">
          <p className="text-xs text-on-surface-variant">Total Item</p>
          <p className="mt-0.5 text-lg font-bold text-on-surface tabular-nums">
            {dummyProducts
              .filter((p) => p.isActive)
              .reduce((s, p) => s + p.stock, 0)
              .toLocaleString("id-ID")}{" "}
            Pcs
          </p>
        </div>
        <div className="rounded-xl bg-surface-container-low p-3">
          <p className="text-xs text-on-surface-variant">Kategori</p>
          <p className="mt-0.5 text-lg font-bold text-on-surface tabular-nums">
            {new Set(dummyProducts.filter((p) => p.isActive).map((p) => p.categoryId)).size}{" "}
            Jenis
          </p>
        </div>
      </div>

      <div className="mt-5">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-on-surface">
            Kesehatan Stok
          </p>
          <p className="text-sm font-semibold text-on-surface tabular-nums">
            {Math.round(health.normalPercentage)}% Optimal
          </p>
        </div>

        <div className="mt-2 flex h-2 overflow-hidden rounded-full bg-surface-container">
          {health.normal > 0 && (
            <div
              className="h-full bg-primary transition-all"
              style={{
                width: `${(health.normal / health.total) * 100}%`,
              }}
            />
          )}
          {health.lowStock > 0 && (
            <div
              className="h-full bg-secondary transition-all"
              style={{
                width: `${(health.lowStock / health.total) * 100}%`,
              }}
            />
          )}
          {health.outOfStock > 0 && (
            <div
              className="h-full bg-error transition-all"
              style={{
                width: `${(health.outOfStock / health.total) * 100}%`,
              }}
            />
          )}
        </div>

        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-on-surface-variant">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-primary" />
            Normal {health.normal}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-secondary" />
            Menipis {health.lowStock}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-error" />
            Habis {health.outOfStock}
          </span>
        </div>
      </div>

      <a
        href="/manajemen-toko"
        className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-surface-container-low py-2.5 text-sm font-medium text-on-surface transition hover:bg-surface-container focus-visible:ring-2 focus-visible:ring-primary"
      >
        <Package className="h-4 w-4" aria-hidden="true" />
        Kelola Inventaris
      </a>
    </section>
  );
}
