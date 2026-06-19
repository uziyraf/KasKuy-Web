import { ArrowRight, ChevronRight } from "lucide-react";
import { formatCurrency } from "@/lib/formatters/currency";
import { dummyRecentActivities, activityTypeStyles, formatDateTime } from "@/lib/data/inventory";
import type { ActivityEntry } from "@/lib/data/inventory";

export default function RecentFinancialActivity() {
  const activities = dummyRecentActivities;

  return (
    <section className="rounded-3xl bg-surface-container-lowest p-5 shadow-card sm:p-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-on-surface">
            Aktivitas Keuangan Terbaru
          </h2>
          <p className="mt-1 text-sm text-on-surface-variant">
            Mutasi pemasukan, pengeluaran, dan transfer terkini
          </p>
        </div>
        <button
          type="button"
          className="hidden items-center gap-1 text-sm font-medium text-primary transition hover:text-primary/80 focus-visible:ring-2 focus-visible:ring-primary sm:inline-flex"
        >
          Lihat Semua Riwayat
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {activities.length === 0 ? (
        <div className="mt-6 flex flex-col items-center py-10">
          <p className="text-base font-medium text-on-surface">
            Belum ada aktivitas keuangan
          </p>
          <p className="mt-1 max-w-md text-center text-sm text-on-surface-variant">
            Transaksi dari kasir, pencatatan manual, dan pindah dana akan
            tampil di sini.
          </p>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="mt-5 hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-outline-variant/20 text-left text-xs font-medium text-on-surface-variant">
                    <th className="pb-3 pr-4 font-medium">Tanggal & Waktu</th>
                    <th className="pb-3 pr-4 font-medium">Kategori</th>
                    <th className="pb-3 pr-4 font-medium">Sumber/Tujuan</th>
                    <th className="pb-3 pr-4 font-medium">Deskripsi</th>
                    <th className="pb-3 text-right font-medium">Jumlah</th>
                  </tr>
                </thead>
                <tbody>
                  {activities.map((act) => (
                    <ActivityRow key={act.id} activity={act} />
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile cards */}
          <div className="mt-5 space-y-3 md:hidden">
            {activities.map((act) => (
              <ActivityCard key={act.id} activity={act} />
            ))}
          </div>
        </>
      )}

      {activities.length > 0 && (
        <button
          type="button"
          className="mt-4 inline-flex w-full items-center justify-center gap-1 text-sm font-medium text-primary transition hover:text-primary/80 focus-visible:ring-2 focus-visible:ring-primary sm:hidden"
        >
          Lihat Semua Riwayat
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </section>
  );
}

function AmountDisplay({ activity }: { activity: ActivityEntry }) {
  if (activity.type === "transfer") {
    return (
      <span className="tabular-nums text-on-surface-variant">
        {formatCurrency(activity.amount)}
      </span>
    );
  }
  if (activity.type === "expense") {
    return (
      <span className="tabular-nums text-red-700">
        &minus;{formatCurrency(activity.amount)}
      </span>
    );
  }
  if (activity.type === "income") {
    return (
      <span className="tabular-nums text-green-800">
        +{formatCurrency(activity.amount)}
      </span>
    );
  }
  return (
    <span className="tabular-nums text-amber-800">
      {formatCurrency(activity.amount)}
    </span>
  );
}

function ActivityRow({ activity }: { activity: ActivityEntry }) {
  const style = activityTypeStyles[activity.type];

  return (
    <tr className="border-b border-outline-variant/10 transition hover:bg-surface-container-low">
      <td className="py-3 pr-4 text-on-surface tabular-nums whitespace-nowrap">
        {formatDateTime(activity.occurredAt)}
      </td>
      <td className="py-3 pr-4">
        <span className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-medium ${style.className}`}>
          {style.label}
        </span>
      </td>
      <td className="py-3 pr-4 text-on-surface-variant whitespace-nowrap">
        {activity.relatedAccountName ? (
          <>
            {activity.accountName}
            <ArrowRight className="mx-1 inline h-3 w-3" aria-hidden="true" />
            {activity.relatedAccountName}
          </>
        ) : (
          activity.accountName
        )}
      </td>
      <td className="py-3 pr-4 text-on-surface-variant max-w-[200px] truncate">
        {activity.description}
      </td>
      <td className="py-3 text-right font-medium">
        <AmountDisplay activity={activity} />
      </td>
    </tr>
  );
}

function ActivityCard({ activity }: { activity: ActivityEntry }) {
  const style = activityTypeStyles[activity.type];

  return (
    <div className="rounded-2xl bg-surface-container-low p-4">
      <div className="flex items-start justify-between">
        <div>
          <span className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-medium ${style.className}`}>
            {style.label}
          </span>
          <p className="mt-1.5 text-xs text-on-surface-variant tabular-nums">
            {formatDateTime(activity.occurredAt)}
          </p>
        </div>
        <div className="text-right font-semibold">
          <AmountDisplay activity={activity} />
        </div>
      </div>
      <p className="mt-2 text-sm text-on-surface-variant">
        {activity.relatedAccountName ? (
          <>
            {activity.accountName}
            <ArrowRight className="mx-1 inline h-3 w-3" aria-hidden="true" />
            {activity.relatedAccountName}
          </>
        ) : (
          activity.accountName
        )}
      </p>
      <p className="mt-0.5 text-sm text-on-surface truncate">
        {activity.description}
      </p>
    </div>
  );
}
