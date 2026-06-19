import { formatCompactCurrency } from "@/lib/formatters/currency";
import type { InventoryProduct } from "@/lib/data/inventory";

type Props = {
  products: InventoryProduct[];
  totalAssetValue: number;
};

export default function CategoryAssetSummary({
  products,
  totalAssetValue,
}: Props) {
  const rawSummary = products
    .filter((p) => p.isActive)
    .reduce(
      (acc, p) => {
        const cat = p.categoryName || "Tanpa Kategori";
        acc[cat] = (acc[cat] ?? 0) + p.purchasePrice * p.stock;
        return acc;
      },
      {} as Record<string, number>,
    );

  const entries = Object.entries(rawSummary)
    .sort(([, a], [, b]) => b - a);

  const top = entries.slice(0, 5);
  const othersTotal =
    entries.length > 5
      ? entries.slice(5).reduce((s, [, v]) => s + v, 0)
      : null;

  return (
    <section className="rounded-2xl border border-teal-700/10 bg-teal-400/10 p-5 sm:p-6">
      <h3 className="text-base font-semibold text-on-surface">
        Ringkasan Kategori
      </h3>
      <p className="mt-0.5 text-sm text-on-surface-variant">
        Nilai aset berdasarkan kategori
      </p>

      <div className="mt-5 space-y-4">
        {entries.length === 0 && (
          <p className="text-sm text-on-surface-variant">
            Belum ada data kategori.
          </p>
        )}

        {top.map(([name, value]) => {
          const pct =
            totalAssetValue > 0 ? (value / totalAssetValue) * 100 : 0;
          return (
            <div key={name}>
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-on-surface">{name}</span>
                <span className="tabular-nums font-medium text-on-surface">
                  {formatCompactCurrency(value)}
                </span>
              </div>
              <div className="mt-1.5 flex items-center gap-3">
                <div
                  className="h-2 flex-1 overflow-hidden rounded-full bg-teal-700/10"
                  role="progressbar"
                  aria-valuenow={Math.round(pct)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className="h-full rounded-full bg-teal-600 transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-10 text-right text-xs tabular-nums text-on-surface-variant">
                  {Math.round(pct)}%
                </span>
              </div>
            </div>
          );
        })}

        {othersTotal !== null && (
          <div>
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-on-surface-variant">
                Lainnya
              </span>
              <span className="tabular-nums text-on-surface-variant">
                {formatCompactCurrency(othersTotal)}
              </span>
            </div>
            <div className="mt-1.5 flex items-center gap-3">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-teal-700/10">
                <div
                  className="h-full rounded-full bg-teal-400/60"
                  style={{
                    width: `${
                      totalAssetValue > 0
                        ? (othersTotal / totalAssetValue) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
              <span className="w-10 text-right text-xs tabular-nums text-on-surface-variant">
                {Math.round(
                  totalAssetValue > 0
                    ? (othersTotal / totalAssetValue) * 100
                    : 0,
                )}
                %
              </span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
