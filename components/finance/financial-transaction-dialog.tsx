"use client";

import { useState, useEffect, useCallback, useRef, type FormEvent } from "react";
import {
  WalletCards,
  X,
  CalendarDays,
  Save,
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
} from "lucide-react";
import { formatCurrency } from "@/lib/formatters/currency";
import { formatRupiah } from "@/lib/data/finance";
import type { TransactionType } from "@/lib/data/finance";
import {
  dummyAccounts,
  expenseCategories,
  incomeCategories,
} from "@/lib/data/finance";

type FinancialTransactionDialogProps = {
  onClose: () => void;
  initialType?: TransactionType;
};

const getTodayDate = () => new Date().toISOString().split("T")[0];

const formatDateDisplay = (iso: string): string => {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

export default function FinancialTransactionDialog({
  onClose,
  initialType,
}: FinancialTransactionDialogProps) {
  const [transactionType, setTransactionType] =
    useState<TransactionType>(initialType ?? "expense");
  const [amount, setAmount] = useState(0);
  const [amountInput, setAmountInput] = useState("");
  const [accountId, setAccountId] = useState("");
  const [category, setCategory] = useState("");
  const [transactionDate, setTransactionDate] = useState(getTodayDate());
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showSuccess, setShowSuccess] = useState(false);
  const [successAmount, setSuccessAmount] = useState(0);
  const [successType, setSuccessType] = useState<TransactionType>("expense");

  const dialogRef = useRef<HTMLDivElement>(null);
  const amountInputRef = useRef<HTMLInputElement>(null);

  const categories =
    transactionType === "expense" ? expenseCategories : incomeCategories;

  const selectedAccount = dummyAccounts.find((a) => a.id === accountId);

  const handleAmountChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value.replace(/\D/g, "");
      const numeric = raw === "" ? 0 : parseInt(raw, 10);
      setAmount(numeric);
      setAmountInput(numeric === 0 ? "" : formatRupiah(numeric));
      if (errors.amount) {
        setErrors((prev) => {
          const next = { ...prev };
          delete next.amount;
          return next;
        });
      }
    },
    [errors.amount],
  );

  const validate = useCallback((): boolean => {
    const newErrors: Record<string, string> = {};

    if (amount <= 0) {
      newErrors.amount = "Nominal transaksi wajib diisi.";
    }

    if (!accountId) {
      newErrors.accountId =
        transactionType === "expense"
          ? "Pilih sumber dana terlebih dahulu."
          : "Pilih tujuan dana terlebih dahulu.";
    }

    if (!category) {
      newErrors.category = "Pilih kategori transaksi.";
    }

    if (!transactionDate) {
      newErrors.transactionDate = "Pilih tanggal transaksi.";
    }

    if (
      transactionType === "expense" &&
      selectedAccount &&
      amount > selectedAccount.currentBalance
    ) {
      newErrors.insufficientBalance = `Saldo ${selectedAccount.name} tidak mencukupi.`;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [amount, accountId, category, transactionDate, transactionType, selectedAccount]);

  const resetForm = useCallback(() => {
    setTransactionType("expense");
    setAmount(0);
    setAmountInput("");
    setAccountId("");
    setCategory("");
    setTransactionDate(getTodayDate());
    setDescription("");
    setErrors({});
    setShowSuccess(false);
  }, []);

  const handleSubmit = useCallback(
    async (e: FormEvent) => {
      e.preventDefault();
      if (!validate()) return;
      setIsSubmitting(true);

      // TODO: Hubungkan dengan Supabase RPC create_financial_transaction()
      // const supabase = createClient();
      // const { data, error } = await supabase.rpc('create_financial_transaction', {
      //   p_store_id: '00000000-0000-0000-0000-000000000000',
      //   p_account_id: accountId,
      //   p_entry_type: transactionType === 'expense' ? 'EXPENSE' : 'INCOME',
      //   p_amount: amount,
      //   p_category: category,
      //   p_description: description.trim() || 'Transaksi manual',
      //   p_occurred_at: transactionDate + 'T00:00:00Z',
      //   p_created_by: userId,
      // });
      await new Promise((resolve) => setTimeout(resolve, 1200));

      setSuccessAmount(amount);
      setSuccessType(transactionType);
      setShowSuccess(true);
      setIsSubmitting(false);
    },
    [validate, amount, transactionType],
  );

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSubmitting) {
        onClose();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose, isSubmitting]);

  useEffect(() => {
    amountInputRef.current?.focus();
  }, []);

  const handleBackdropClick = useCallback(
    (e: React.MouseEvent) => {
      if (e.target === e.currentTarget && !isSubmitting) {
        onClose();
      }
    },
    [onClose, isSubmitting],
  );

  const handleTypeChange = useCallback((type: TransactionType) => {
    setTransactionType(type);
    setCategory("");
    setAccountId("");
    setErrors({});
  }, []);

  const canSubmit =
    amount > 0 &&
    accountId !== "" &&
    category !== "" &&
    transactionDate !== "" &&
    !isSubmitting;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-[1px] p-4"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-label="Catat Transaksi Keuangan"
    >
      <div
        ref={dialogRef}
        className="flex w-full max-w-[512px] max-h-[90vh] flex-col overflow-y-auto rounded-[2rem] bg-surface-container-lowest shadow-popover"
      >
        {showSuccess ? (
          <div className="flex flex-col items-center px-8 py-10">
            <div
              className={`flex h-16 w-16 items-center justify-center rounded-full ${
                successType === "expense"
                  ? "bg-error-container/30"
                  : "bg-tertiary-container/30"
              }`}
            >
              <CheckCircle2
                className={`h-8 w-8 ${
                  successType === "expense" ? "text-error" : "text-tertiary"
                }`}
              />
            </div>
            <h2 className="mt-4 text-xl font-semibold text-on-surface">
              Transaksi Berhasil
            </h2>
            <p className="mt-1 text-sm text-on-surface-variant text-center">
              {successType === "expense"
                ? `Pengeluaran ${formatCurrency(successAmount)} berhasil dicatat.`
                : `Pemasukan ${formatCurrency(successAmount)} berhasil dicatat.`}
            </p>

            <div className="mt-6 w-full rounded-2xl bg-surface-container-low p-5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-on-surface-variant">Tipe</span>
                <span className="font-medium text-on-surface">
                  {successType === "expense" ? "Pengeluaran" : "Pemasukan"}
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between text-sm">
                <span className="text-on-surface-variant">Nominal</span>
                <span className="font-medium text-on-surface">
                  {formatCurrency(successAmount)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={resetForm}
              className="mt-6 w-full rounded-2xl bg-primary py-3 font-semibold text-on-primary transition hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-primary"
            >
              Transaksi Baru
            </button>
            <button
              type="button"
              onClick={onClose}
              className="mt-3 text-sm font-medium text-primary hover:underline focus-visible:ring-2 focus-visible:ring-primary"
            >
              Tutup
            </button>
          </div>
        ) : (
          <>
            <div className="relative flex items-center gap-3 px-5 pb-4 pt-5 sm:px-8 sm:pt-8">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-container/20">
                <WalletCards
                  className="h-5 w-5 text-primary"
                  aria-hidden="true"
                />
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-semibold text-on-surface">
                  Catat Transaksi Keuangan
                </h2>
                <p className="text-sm text-on-surface-variant">
                  Kelola arus kas retail Anda dengan presisi.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup modal transaksi keuangan"
                className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-surface-container-low focus-visible:ring-2 focus-visible:ring-primary"
              >
                <X
                  className="h-5 w-5 text-on-surface-variant"
                  aria-hidden="true"
                />
              </button>
            </div>

            <div className="border-t border-outline-variant/20" />

            <form
              onSubmit={handleSubmit}
              className="space-y-5 px-5 py-5 sm:px-8 sm:py-6"
            >
              {/* Transaction Type Segmented Control */}
              <div className="flex bg-surface-container-low rounded-2xl p-1">
                <button
                  type="button"
                  role="radio"
                  aria-checked={transactionType === "expense"}
                  onClick={() => handleTypeChange("expense")}
                  className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition focus-visible:ring-2 focus-visible:ring-primary ${
                    transactionType === "expense"
                      ? "bg-primary text-on-primary shadow-sm"
                      : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  <ArrowDownLeft className="h-4 w-4" aria-hidden="true" />
                  Pengeluaran
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={transactionType === "income"}
                  onClick={() => handleTypeChange("income")}
                  className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition focus-visible:ring-2 focus-visible:ring-primary ${
                    transactionType === "income"
                      ? "bg-primary text-on-primary shadow-sm"
                      : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  Pemasukan
                </button>
              </div>

              {/* Nominal */}
              <div>
                <label
                  htmlFor="transaction-amount"
                  className="mb-1.5 block text-sm font-medium text-on-surface"
                >
                  Nominal (IDR)
                </label>
                <div
                  className={`flex items-center rounded-2xl bg-surface-container-low px-4 transition focus-within:ring-2 focus-within:ring-primary ${
                    errors.amount
                      ? "ring-2 ring-error"
                      : "focus-within:border-transparent"
                  }`}
                >
                  <span className="text-sm font-medium text-on-surface-variant mr-1">
                    Rp
                  </span>
                  <input
                    id="transaction-amount"
                    ref={amountInputRef}
                    type="text"
                    inputMode="numeric"
                    placeholder="0"
                    value={amountInput}
                    onChange={handleAmountChange}
                    className="w-full bg-transparent py-3 text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none tabular-nums"
                  />
                </div>
                {errors.amount && (
                  <p
                    className="mt-1.5 text-xs text-error"
                    role="alert"
                  >
                    {errors.amount}
                  </p>
                )}
              </div>

              {/* Account Select */}
              <div>
                <label
                  htmlFor="transaction-account"
                  className="mb-1.5 block text-sm font-medium text-on-surface"
                >
                  {transactionType === "expense"
                    ? "Sumber Dana"
                    : "Tujuan Dana"}
                </label>
                <div className="relative">
                  <select
                    id="transaction-account"
                    value={accountId}
                    onChange={(e) => {
                      setAccountId(e.target.value);
                      if (errors.accountId) {
                        setErrors((prev) => {
                          const next = { ...prev };
                          delete next.accountId;
                          return next;
                        });
                      }
                    }}
                    className={`w-full appearance-none rounded-2xl bg-surface-container-low px-4 py-3 pr-10 text-sm text-on-surface focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary ${
                      errors.accountId ? "ring-2 ring-error" : ""
                    }`}
                  >
                    <option value="">Pilih akun</option>
                    {dummyAccounts.map((acc) => (
                      <option key={acc.id} value={acc.id}>
                        {acc.name} — Rp{formatRupiah(acc.currentBalance)}
                      </option>
                    ))}
                  </select>
                  <svg
                    className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-on-surface-variant"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </div>
                {errors.accountId && (
                  <p className="mt-1.5 text-xs text-error" role="alert">
                    {errors.accountId}
                  </p>
                )}
                {selectedAccount && (
                  <p className="mt-1.5 text-xs text-on-surface-variant">
                    Saldo: {formatCurrency(selectedAccount.currentBalance)}
                  </p>
                )}
              </div>

              {/* Category */}
              <div>
                <label
                  htmlFor="transaction-category"
                  className="mb-1.5 block text-sm font-medium text-on-surface"
                >
                  Kategori
                </label>
                <div className="relative">
                  <select
                    id="transaction-category"
                    value={category}
                    onChange={(e) => {
                      setCategory(e.target.value);
                      if (errors.category) {
                        setErrors((prev) => {
                          const next = { ...prev };
                          delete next.category;
                          return next;
                        });
                      }
                    }}
                    className={`w-full appearance-none rounded-2xl bg-surface-container-low px-4 py-3 pr-10 text-sm text-on-surface focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary ${
                      errors.category ? "ring-2 ring-error" : ""
                    }`}
                  >
                    <option value="">Pilih kategori</option>
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <svg
                    className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-on-surface-variant"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </div>
                {errors.category && (
                  <p className="mt-1.5 text-xs text-error" role="alert">
                    {errors.category}
                  </p>
                )}
              </div>

              {/* Date */}
              <div>
                <label
                  htmlFor="transaction-date"
                  className="mb-1.5 block text-sm font-medium text-on-surface"
                >
                  Tanggal Transaksi
                </label>
                <div className="relative">
                  <CalendarDays
                    className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-on-surface-variant pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="transaction-date"
                    type="date"
                    value={transactionDate}
                    onChange={(e) => setTransactionDate(e.target.value)}
                    max={getTodayDate()}
                    className={`w-full rounded-2xl bg-surface-container-low py-3 pl-10 pr-4 text-sm text-on-surface focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary ${
                      errors.transactionDate ? "ring-2 ring-error" : ""
                    }`}
                  />
                </div>
                {transactionDate && (
                  <p className="mt-1.5 text-xs text-on-surface-variant">
                    {formatDateDisplay(transactionDate)}
                  </p>
                )}
                {errors.transactionDate && (
                  <p className="mt-1.5 text-xs text-error" role="alert">
                    {errors.transactionDate}
                  </p>
                )}
              </div>

              {/* Description */}
              <div>
                <label
                  htmlFor="transaction-description"
                  className="mb-1.5 block text-sm font-medium text-on-surface"
                >
                  Keterangan{" "}
                  <span className="text-on-surface-variant">(Opsional)</span>
                </label>
                <textarea
                  id="transaction-description"
                  rows={3}
                  placeholder={
                    transactionType === "expense"
                      ? "Contoh: Pembelian stok beras untuk toko..."
                      : "Contoh: Penambahan modal usaha..."
                  }
                  value={description}
                  onChange={(e) => {
                    if (e.target.value.length <= 500) {
                      setDescription(e.target.value);
                    }
                  }}
                  className="w-full resize-none rounded-2xl bg-surface-container-low px-4 py-3 text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <div className="mt-1 flex justify-between text-xs text-on-surface-variant">
                  <span>
                    {description.trim().length > 0
                      ? `${description.trim().length}/500`
                      : ""}
                  </span>
                  <span>{description.length}/500</span>
                </div>
              </div>

              {/* Preview */}
              {amount > 0 && selectedAccount && (
                <div
                  className={`rounded-2xl p-4 text-sm ${
                    transactionType === "expense"
                      ? "bg-error-container/20"
                      : "bg-tertiary-container/20"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {transactionType === "expense" ? (
                      <ArrowDownLeft
                        className="h-4 w-4 text-error shrink-0"
                        aria-hidden="true"
                      />
                    ) : (
                      <ArrowUpRight
                        className="h-4 w-4 text-tertiary shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    <span
                      className={
                        transactionType === "expense"
                          ? "text-on-surface-variant"
                          : "text-on-surface-variant"
                      }
                    >
                      Saldo{" "}
                      <span className="font-medium text-on-surface">
                        {selectedAccount.name}
                      </span>{" "}
                      akan{" "}
                      <span
                        className={`font-semibold ${
                          transactionType === "expense"
                            ? "text-error"
                            : "text-tertiary"
                        }`}
                      >
                        {transactionType === "expense"
                          ? "berkurang"
                          : "bertambah"}
                      </span>{" "}
                      {formatCurrency(amount)}
                    </span>
                  </div>
                </div>
              )}

              {errors.insufficientBalance && (
                <p className="text-xs text-error" role="alert">
                  {errors.insufficientBalance}
                </p>
              )}

              {category === "Pembelian Stok" && (
                <p className="text-xs text-on-surface-variant bg-surface-container-low rounded-2xl px-4 py-2">
                  Pencatatan ini tidak otomatis mengubah jumlah stok. Tambahkan
                  stok melalui modul stok masuk.
                </p>
              )}

              {/* Footer */}
              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-2xl px-6 py-3 text-sm font-medium text-on-surface-variant transition hover:bg-surface-container-low focus-visible:ring-2 focus-visible:ring-primary"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={!canSubmit}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-3 text-sm font-semibold text-on-primary shadow-sm transition hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <span className="flex items-center gap-2">
                      <svg
                        className="h-4 w-4 animate-spin"
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                        />
                      </svg>
                      Menyimpan...
                    </span>
                  ) : (
                    <>
                      <Save className="h-4 w-4" aria-hidden="true" />
                      Simpan Transaksi
                    </>
                  )}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
