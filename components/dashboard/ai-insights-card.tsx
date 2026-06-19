import {
  Sparkles,
  TrendingUp,
  PackagePlus,
} from "lucide-react";
import { dashboardData } from "@/lib/data/dashboard";
import DashboardCard from "./dashboard-card";
import ActivityList from "./activity-list";

export default function AiInsightsCard() {
  const { activities } = dashboardData;

  return (
    <DashboardCard>
      <div className="mb-5 flex items-center gap-3 lg:mb-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-container/20">
          <Sparkles className="h-5 w-5 text-primary" aria-hidden="true" />
        </div>
        <h2 className="text-xl font-semibold text-on-surface lg:text-2xl">
          Wawasan AI
        </h2>
      </div>

      <div className="space-y-3">
        <div className="rounded-2xl border border-primary-container/30 p-4">
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-tertiary-container/20">
              <TrendingUp className="h-5 w-5 text-tertiary" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-on-surface">
                  Prediksi Stok
                </span>
                <span className="inline-flex items-center rounded-full bg-secondary-container/50 px-2 py-0.5 text-[10px] font-medium text-on-secondary-container">
                  Insight contoh
                </span>
              </div>
              <p className="mt-1 text-sm text-on-surface-variant">
                Indomie diprediksi mengalami peningkatan permintaan minggu
                depan menjelang akhir bulan.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-secondary-container/30 p-4">
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary-container/20">
              <PackagePlus className="h-5 w-5 text-secondary" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-on-surface">
                  Saran Bundling
                </span>
                <span className="inline-flex items-center rounded-full bg-secondary-container/50 px-2 py-0.5 text-[10px] font-medium text-on-secondary-container">
                  Insight contoh
                </span>
              </div>
              <p className="mt-1 text-sm text-on-surface-variant">
                Kopi dan gula sering dibeli bersamaan. Pertimbangkan
                membuat paket bundling hemat.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6">
        <span className="block text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
          RIWAYAT AKTIVITAS
        </span>
        <div className="mt-2">
          <ActivityList items={activities} />
        </div>
      </div>
    </DashboardCard>
  );
}
