"use client";

import { Sparkles } from "lucide-react";
import type { InventoryProduct } from "@/lib/data/inventory";

type Props = {
  products: InventoryProduct[];
};

export default function StockAutomationCard({ products }: Props) {
  const active = products.filter((p) => p.isActive);

  const restockCandidates = active.filter(
    (p) => p.stock > 0 && p.stock <= p.minimumStock && p.salesLast30Days > 0,
  );

  const dailySales = restockCandidates.map((p) => ({
    name: p.name,
    stock: p.stock,
    dailyAvg: p.salesLast30Days / 30,
  }));

  const hasSalesData = active.some((p) => p.salesLast30Days > 0);

  return (
    <section className="rounded-2xl border border-slate-200/50 bg-white p-5 shadow-[0_4px_20px_rgba(100,116,139,0.06)] sm:p-6">
      <div className="flex items-start gap-3">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-100">
          <Sparkles className="h-4 w-4 text-teal-700" aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-base font-semibold text-on-surface">
            Prediksi Stok
          </h3>

          {!hasSalesData ? (
            <>
              <p className="mt-2 text-sm text-on-surface-variant">
                Data penjualan belum mencukupi untuk memperkirakan waktu stok
                ulang. Mulai catat transaksi untuk mengaktifkan fitur ini.
              </p>
              <button
                type="button"
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-teal-800 focus-visible:ring-2 focus-visible:ring-teal-600"
                onClick={() => alert("Fitur Prediksi Stok akan tersedia pada pembaruan berikutnya.")}
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Aktifkan Sekarang
              </button>
            </>
          ) : restockCandidates.length === 0 ? (
            <p className="mt-2 text-sm text-on-surface-variant">
              Semua produk dalam kondisi stok aman. Tidak ada rekomendasi stok
              ulang saat ini.
            </p>
          ) : (
            <>
              <p className="mt-2 text-sm text-on-surface">
                <strong className="text-teal-700">
                  {restockCandidates.length} produk
                </strong>{" "}
                mendekati atau di bawah stok minimum dan membutuhkan perhatian.
              </p>

              <div className="mt-3 space-y-2">
                {dailySales.slice(0, 5).map((item) => {
                  const daysLeft =
                    item.dailyAvg > 0
                      ? Math.round(item.stock / item.dailyAvg)
                      : null;
                  return (
                    <div
                      key={item.name}
                      className="flex items-center justify-between rounded-lg bg-amber-50 px-3 py-2 text-sm"
                    >
                      <span className="font-medium text-on-surface">
                        {item.name}
                      </span>
                      <span className="tabular-nums text-amber-800">
                        {daysLeft !== null
                          ? `${daysLeft} hari lagi`
                          : "Tidak terjual"}
                      </span>
                    </div>
                  );
                })}
              </div>

              {restockCandidates.length > 5 && (
                <p className="mt-2 text-xs text-on-surface-variant">
                  +{restockCandidates.length - 5} produk lainnya
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
