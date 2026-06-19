import CashierQuickActions from "./cashier-quick-actions";
import FinanceOverviewCard from "./finance-overview-card";
import TransactionHistoryCard from "./transaction-history-card";
import AiInsightsCard from "./ai-insights-card";

export default function DashboardOverview() {
  return (
    <div>
      <div className="mb-6 lg:mb-8">
        <h1 className="text-2xl font-semibold text-on-surface lg:text-3xl">
          Dashboard
        </h1>
        <p className="mt-1 text-sm text-on-surface-variant lg:text-base">
          Pantau transaksi, stok, keuangan, dan rekomendasi bisnis toko.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <CashierQuickActions />
        </div>
        <div className="xl:col-span-5">
          <FinanceOverviewCard />
        </div>
        <div className="xl:col-span-7">
          <TransactionHistoryCard />
        </div>
        <div className="xl:col-span-5">
          <AiInsightsCard />
        </div>
      </div>

    </div>
  );
}
