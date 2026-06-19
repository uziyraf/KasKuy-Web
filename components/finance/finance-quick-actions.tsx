import { ArrowLeftRight, ClipboardCheck } from "lucide-react";

export default function FinanceQuickActions() {
  return (
    <div className="grid grid-cols-2 gap-3">
      <button
        type="button"
        className="flex flex-col items-center gap-2 rounded-2xl bg-surface-container-lowest p-4 shadow-card transition hover:bg-surface-container-low focus-visible:ring-2 focus-visible:ring-primary"
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100">
          <ArrowLeftRight className="h-5 w-5 text-blue-700" aria-hidden="true" />
        </div>
        <span className="text-sm font-medium text-on-surface">
          Mutasi Kas
        </span>
      </button>

      <a
        href="/manajemen-toko/aset-barang"
        className="flex flex-col items-center gap-2 rounded-2xl bg-surface-container-lowest p-4 shadow-card transition hover:bg-surface-container-low focus-visible:ring-2 focus-visible:ring-primary"
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100">
          <ClipboardCheck className="h-5 w-5 text-amber-800" aria-hidden="true" />
        </div>
        <span className="text-sm font-medium text-on-surface">
          Audit Stok
        </span>
      </a>
    </div>
  );
}
