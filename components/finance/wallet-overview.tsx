"use client";

import { useState } from "react";
import {
  Banknote,
  Landmark,
  Smartphone,
  WalletCards,
  MoreVertical,
  ArrowRight,
  Plus,
} from "lucide-react";
import { formatCurrency } from "@/lib/formatters/currency";
import { walletVisuals } from "@/lib/data/inventory";
import type { Wallet, WalletType } from "@/lib/data/finance";

type WalletOverviewProps = {
  wallets: Wallet[];
  totalBalance: number;
  onAddWallet: () => void;
  onSelectWallet: (wallet: Wallet) => void;
};

const typeIcons: Record<WalletType, typeof Banknote> = {
  cash: Banknote,
  bank: Landmark,
  ewallet: Smartphone,
  other: WalletCards,
};

function WalletCard({
  wallet,
  onSelect,
}: {
  wallet: Wallet;
  onSelect: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const visual = walletVisuals[wallet.type];
  const Icon = typeIcons[wallet.type];

  return (
    <div className="group relative rounded-2xl bg-surface-container-low p-4 transition-colors hover:border-primary/20 hover:bg-surface-container">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-xl ${visual.containerClass}`}
          >
            <Icon className={`h-5 w-5 ${visual.iconClass}`} aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-semibold text-on-surface">
              {wallet.name}
            </p>
            <p className="text-xs font-medium text-on-surface-variant">
              {walletVisuals[wallet.type].label}
            </p>
          </div>
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={`Menu untuk ${wallet.name}`}
            className="flex h-8 w-8 items-center justify-center rounded-full opacity-0 transition hover:bg-surface-container-lowest focus-visible:ring-2 focus-visible:ring-primary group-hover:opacity-100"
          >
            <MoreVertical className="h-4 w-4 text-on-surface-variant" aria-hidden="true" />
          </button>

          {menuOpen && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setMenuOpen(false)}
              />
              <div className="absolute right-0 z-20 mt-1 w-48 rounded-xl bg-surface-container-lowest py-1 shadow-popover">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onSelect();
                  }}
                  className="flex w-full items-center px-4 py-2 text-sm text-on-surface hover:bg-surface-container-low"
                >
                  Lihat Detail
                </button>
                <button
                  type="button"
                  className="flex w-full items-center px-4 py-2 text-sm text-on-surface hover:bg-surface-container-low"
                >
                  Ubah Nama Dompet
                </button>
                <button
                  type="button"
                  className="flex w-full items-center px-4 py-2 text-sm text-on-surface hover:bg-surface-container-low"
                >
                  Pindah Dana
                </button>
                <div className="border-t border-outline-variant/20" />
                <button
                  type="button"
                  className="flex w-full items-center px-4 py-2 text-sm text-on-surface-variant hover:bg-surface-container-low"
                >
                  Nonaktifkan Dompet
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      <p className="mt-3 text-lg font-bold text-on-surface tabular-nums">
        {formatCurrency(wallet.currentBalance)}
      </p>

      <button
        type="button"
        onClick={onSelect}
        className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-primary transition hover:text-primary/80 focus-visible:ring-2 focus-visible:ring-primary"
      >
        Lihat Detail
        <ArrowRight className="h-3 w-3" aria-hidden="true" />
      </button>
    </div>
  );
}

export default function WalletOverview({
  wallets,
  totalBalance,
  onAddWallet,
  onSelectWallet,
}: WalletOverviewProps) {
  return (
    <section className="rounded-3xl bg-surface-container-lowest p-5 shadow-card sm:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-on-surface">
            Daftar Dompet & Kas
          </h2>
          <p className="mt-1 text-sm text-on-surface-variant">
            Status saldo terkini di semua akun pembayaran
          </p>
        </div>
        <div className="shrink-0 rounded-2xl bg-surface-container-low p-4 sm:text-right">
          <p className="text-xs font-medium text-on-surface-variant">
            TOTAL SALDO KAS
          </p>
          <p className="text-xl font-bold text-primary tabular-nums leading-tight">
            {formatCurrency(totalBalance)}
          </p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {wallets.map((wallet) => (
          <WalletCard
            key={wallet.id}
            wallet={wallet}
            onSelect={() => onSelectWallet(wallet)}
          />
        ))}

        <button
          type="button"
          onClick={onAddWallet}
          aria-label="Tambah dompet baru"
          className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-outline-variant/50 bg-surface-container-lowest p-6 transition hover:bg-surface-container-low focus-visible:ring-2 focus-visible:ring-primary"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-container/20">
            <Plus className="h-5 w-5 text-primary" aria-hidden="true" />
          </div>
          <p className="text-sm font-medium text-on-surface">
            Tambah Dompet Baru
          </p>
        </button>
      </div>

      {wallets.length === 0 && (
        <div className="mt-6 flex flex-col items-center py-10">
          <WalletCards className="h-12 w-12 text-on-surface-variant/30" aria-hidden="true" />
          <p className="mt-4 text-base font-medium text-on-surface">
            Belum ada dompet keuangan
          </p>
          <p className="mt-1 max-w-sm text-center text-sm text-on-surface-variant">
            Tambahkan dompet pertama untuk mulai mencatat pemasukan,
            pengeluaran, dan perpindahan dana.
          </p>
          <button
            type="button"
            onClick={onAddWallet}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary transition hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Tambah Dompet
          </button>
        </div>
      )}
    </section>
  );
}
