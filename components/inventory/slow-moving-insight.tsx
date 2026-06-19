import { Sparkles, Eye } from "lucide-react";
import { formatCurrency } from "@/lib/formatters/currency";
import type { InventoryProduct } from "@/lib/data/inventory";

type Props = {
  products: InventoryProduct[];
};

export default function SlowMovingInsight({ products }: Props) {
  const active = products.filter((p) => p.isActive && p.stock > 0);
  const threshold = 10;
  const slow = active.filter((p) => p.salesLast30Days <= threshold);
  const trappedValue = slow.reduce(
    (s, p) => s + p.purchasePrice * p.stock,
    0,
  );

  const canCompute = active.some((p) => p.salesLast30Days > 0);

  return (
    <section className="rounded-2xl border border-slate-200/50 bg-blue-100/50 p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-200">
          <Sparkles className="h-4 w-4 text-blue-800" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-on-surface">
            Wawasan Inventaris
          </h3>

          {!canCompute ? (
            <p className="mt-2 text-sm text-on-surface-variant">
              Data penjualan belum cukup untuk menghitung produk dengan
              perputaran lambat.
            </p>
          ) : slow.length === 0 ? (
            <p className="mt-2 text-sm text-on-surface-variant">
              Semua produk aktif memiliki perputaran yang baik. Tidak
              ditemukan indikasi produk lambat.
            </p>
          ) : (
            <>
              <p className="mt-2 text-sm text-on-surface">
                Ada{" "}
                <strong className="text-blue-800">{slow.length} produk</strong>{" "}
                dengan perputaran lambat (≤{threshold} terjual / 30 hari).
                Nilai aset tertahan sebesar{" "}
                <strong className="text-blue-800">
                  {formatCurrency(trappedValue)}
                </strong>
                .
              </p>
              <p className="mt-1 text-sm text-on-surface-variant">
                Pertimbangkan promo khusus atau bundling untuk mengurangi stok
                menumpuk.
              </p>
              <button
                type="button"
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-200 px-4 py-2 text-sm font-medium text-blue-900 transition hover:bg-blue-300 focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <Eye className="h-4 w-4" aria-hidden="true" />
                Lihat Produk
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
