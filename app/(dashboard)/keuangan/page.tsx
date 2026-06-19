"use client";

import { useState, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { FileText, Plus } from "lucide-react";
import FinancialTransactionDialog from "@/components/finance/financial-transaction-dialog";
import AddWalletDialog from "@/components/finance/add-wallet-dialog";
import WalletOverview from "@/components/finance/wallet-overview";
import InventoryAssetCard from "@/components/finance/inventory-asset-card";
import FinancialInsightCard from "@/components/finance/financial-insight-card";
import FinanceQuickActions from "@/components/finance/finance-quick-actions";
import RecentFinancialActivity from "@/components/finance/recent-financial-activity";
import { dummyAccounts } from "@/lib/data/finance";
import type { Wallet as WalletType } from "@/lib/data/finance";

function KeuanganContent() {
  const searchParams = useSearchParams();
  const aksiParam = searchParams.get("aksi");
  const initialDialogOpen =
    aksiParam === "pemasukan" || aksiParam === "pengeluaran";
  const defaultType =
    aksiParam === "pemasukan"
      ? ("income" as const)
      : aksiParam === "pengeluaran"
        ? ("expense" as const)
        : undefined;

  const [showTransactionDialog, setShowTransactionDialog] =
    useState(initialDialogOpen);
  const [showAddWallet, setShowAddWallet] = useState(false);
  const [showAssetMenu, setShowAssetMenu] = useState(false);
  const [wallets, setWallets] = useState<WalletType[]>(() =>
    dummyAccounts.map((a) => ({
      id: a.id,
      name: a.name,
      type:
        a.accountType === "CASH"
          ? "cash"
          : a.accountType === "BANK"
            ? "bank"
            : "ewallet",
      openingBalance: a.currentBalance,
      currentBalance: a.currentBalance,
    })),
  );

  const totalBalance = wallets.reduce(
    (sum, w) => sum + w.currentBalance,
    0,
  );

  const handleWalletCreated = useCallback((wallet: WalletType) => {
    setWallets((prev) => [...prev, wallet]);
  }, []);

  const handleSelectWallet = useCallback((wallet: WalletType) => {
    void wallet;
    // TODO: Buka halaman/modal detail dompet
  }, []);

  const handlePdfReport = useCallback(() => {
    // TODO: Implementasi export laporan PDF
    alert("Fitur Laporan PDF akan tersedia pada pembaruan berikutnya.");
  }, []);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-[32px] font-semibold leading-tight text-on-surface">
            Aset & Keuangan
          </h1>
          <p className="mt-1 text-on-surface-variant">
            Kelola dompet, kas, dan nilai persediaan toko Anda dalam satu
            tempat.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handlePdfReport}
            className="inline-flex items-center gap-2 rounded-full bg-surface-container-low px-5 py-2.5 text-sm font-medium text-primary transition hover:bg-surface-container focus-visible:ring-2 focus-visible:ring-primary"
          >
            <FileText className="h-4 w-4" aria-hidden="true" />
            Laporan PDF
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setShowAssetMenu(!showAssetMenu)}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary shadow-sm transition hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-primary"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Tambah Aset
            </button>

            {showAssetMenu && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setShowAssetMenu(false)}
                />
                <div className="absolute right-0 z-20 mt-2 w-56 rounded-xl bg-surface-container-lowest py-1 shadow-popover">
                  <button
                    type="button"
                    onClick={() => {
                      setShowAssetMenu(false);
                      setShowAddWallet(true);
                    }}
                    className="flex w-full items-center px-4 py-2.5 text-sm text-on-surface hover:bg-surface-container-low"
                  >
                    Tambah Dompet
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAssetMenu(false);
                      setShowTransactionDialog(true);
                    }}
                    className="flex w-full items-center px-4 py-2.5 text-sm text-on-surface hover:bg-surface-container-low"
                  >
                    Catat Transaksi
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAssetMenu(false);
                      alert(
                        "Fitur Pindah Dana akan tersedia pada pembaruan berikutnya.",
                      );
                    }}
                    className="flex w-full items-center px-4 py-2.5 text-sm text-on-surface hover:bg-surface-container-low"
                  >
                    Pindah Dana
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <section className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(300px,1fr)]">
        <WalletOverview
          wallets={wallets}
          totalBalance={totalBalance}
          onAddWallet={() => setShowAddWallet(true)}
          onSelectWallet={handleSelectWallet}
        />

        <aside className="space-y-6">
          <InventoryAssetCard />
          <FinancialInsightCard />
          <FinanceQuickActions />
        </aside>
      </section>

      <RecentFinancialActivity />

      {/* Dialogs */}
      {showTransactionDialog && (
        <FinancialTransactionDialog
          onClose={() => setShowTransactionDialog(false)}
          initialType={defaultType}
        />
      )}

      {showAddWallet && (
        <AddWalletDialog
          onClose={() => setShowAddWallet(false)}
          onSuccess={handleWalletCreated}
          existingWallets={wallets}
        />
      )}
    </div>
  );
}

export default function KeuanganPage() {
  return (
    <Suspense fallback={null}>
      <KeuanganContent />
    </Suspense>
  );
}
