"use client";

import { useState } from "react";
import { Trash2, X, Ban } from "lucide-react";
import type { InventoryProduct } from "@/lib/data/inventory";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: InventoryProduct;
  hasTransactionHistory: boolean;
  onConfirm: (product: InventoryProduct, action: "delete" | "deactivate") => void;
};

export default function DeleteConfirmDialog({
  open,
  onOpenChange,
  product,
  hasTransactionHistory,
  onConfirm,
}: Props) {
  const [isProcessing, setIsProcessing] = useState(false);

  const handleConfirm = async (action: "delete" | "deactivate") => {
    setIsProcessing(true);
    await new Promise((r) => setTimeout(r, 300));
    onConfirm(product, action);
    setIsProcessing(false);
    onOpenChange(false);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-[1px] p-4">
      <div className="flex w-[calc(100%-2rem)] max-w-md flex-col overflow-hidden rounded-3xl bg-white shadow-popover">
        {/* Header */}
        <header className="flex items-start gap-3 px-6 pt-6 pb-4 sm:px-8 sm:pt-8">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-100">
            <Trash2 className="h-5 w-5 text-red-600" aria-hidden="true" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-semibold text-on-surface">
              {hasTransactionHistory ? "Nonaktifkan Barang?" : "Hapus Barang?"}
            </h2>
            <p className="mt-1 text-sm text-on-surface-variant">
              {hasTransactionHistory
                ? `Barang "${product.name}" sudah memiliki riwayat transaksi atau stok.`
                : `Barang "${product.name}" akan dihapus secara permanen.`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            aria-label="Tutup dialog konfirmasi"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-on-surface-variant transition hover:bg-surface-container-low"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        {/* Body */}
        <div className="px-6 pb-2 sm:px-8">
          <p className="text-sm text-on-surface-variant">
            {hasTransactionHistory
              ? "Barang tidak lagi dapat dipilih pada transaksi baru, tetapi seluruh riwayat transaksi dan stok tetap disimpan."
              : "Tindakan ini tidak dapat dibatalkan."}
          </p>
        </div>

        {/* Footer */}
        <footer className="flex flex-col-reverse gap-3 bg-blue-50/50 px-6 py-4 sm:flex-row sm:justify-end sm:px-8">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            disabled={isProcessing}
            className="rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-on-surface transition hover:bg-surface-container-low disabled:opacity-50"
          >
            Batal
          </button>
          {hasTransactionHistory ? (
            <button
              type="button"
              onClick={() => handleConfirm("deactivate")}
              disabled={isProcessing}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Ban className="h-4 w-4" aria-hidden="true" />
              {isProcessing ? "Memproses..." : "Nonaktifkan Barang"}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleConfirm("delete")}
              disabled={isProcessing}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              {isProcessing ? "Memproses..." : "Ya, Hapus"}
            </button>
          )}
        </footer>
      </div>
    </div>
  );
}
