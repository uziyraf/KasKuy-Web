"use client";

import { useState, useEffect, useCallback, useRef, type FormEvent } from "react";
import {
  WalletCards,
  Landmark,
  Banknote,
  Smartphone,
  Info,
  Plus,
  X,
  CheckCircle2,
} from "lucide-react";
import { formatCurrency } from "@/lib/formatters/currency";
import { formatRupiah } from "@/lib/data/finance";
import { walletTypes } from "@/lib/data/finance";
import type { WalletType, Wallet } from "@/lib/data/finance";

type AddWalletDialogProps = {
  onClose: () => void;
  onSuccess: (wallet: Wallet) => void;
  existingWallets: Wallet[];
};

const typeIcons: Record<WalletType, typeof Banknote> = {
  cash: Banknote,
  bank: Landmark,
  ewallet: Smartphone,
  other: WalletCards,
};

export default function AddWalletDialog({
  onClose,
  onSuccess,
  existingWallets,
}: AddWalletDialogProps) {
  const [walletName, setWalletName] = useState("");
  const [walletType, setWalletType] = useState<WalletType | "">("");
  const [openingBalance, setOpeningBalance] = useState(0);
  const [openingBalanceInput, setOpeningBalanceInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showSuccess, setShowSuccess] = useState(false);
  const [successWalletName, setSuccessWalletName] = useState("");
  const [successBalance, setSuccessBalance] = useState(0);

  const nameInputRef = useRef<HTMLInputElement>(null);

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
    nameInputRef.current?.focus();
  }, []);

  const handleBackdropClick = useCallback(
    (e: React.MouseEvent) => {
      if (e.target === e.currentTarget && !isSubmitting) {
        onClose();
      }
    },
    [onClose, isSubmitting],
  );

  const handleBalanceChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value.replace(/\D/g, "");
      const numeric = raw === "" ? 0 : parseInt(raw, 10);
      setOpeningBalance(numeric);
      setOpeningBalanceInput(numeric === 0 ? "" : formatRupiah(numeric));
      if (errors.openingBalance) {
        setErrors((prev) => {
          const next = { ...prev };
          delete next.openingBalance;
          return next;
        });
      }
    },
    [errors.openingBalance],
  );

  const validate = useCallback((): boolean => {
    const newErrors: Record<string, string> = {};
    const trimmed = walletName.trim();

    if (!trimmed) {
      newErrors.walletName = "Nama dompet wajib diisi.";
    } else if (trimmed.length < 2) {
      newErrors.walletName = "Nama dompet minimal 2 karakter.";
    } else if (trimmed.length > 100) {
      newErrors.walletName = "Nama dompet maksimal 100 karakter.";
    } else {
      const duplicate = existingWallets.some(
        (w) => w.name.toLowerCase() === trimmed.toLowerCase(),
      );
      if (duplicate) {
        newErrors.walletName = "Nama dompet sudah digunakan.";
      }
    }

    if (!walletType) {
      newErrors.walletType = "Pilih tipe dompet.";
    }

    if (openingBalance < 0) {
      newErrors.openingBalance = "Saldo awal tidak boleh negatif.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [walletName, walletType, openingBalance, existingWallets]);

  const resetForm = useCallback(() => {
    setWalletName("");
    setWalletType("");
    setOpeningBalance(0);
    setOpeningBalanceInput("");
    setErrors({});
    setShowSuccess(false);
  }, []);

  const handleSubmit = useCallback(
    async (e: FormEvent) => {
      e.preventDefault();
      if (!validate()) return;
      setIsSubmitting(true);

      // TODO: Hubungkan dengan Supabase RPC create_wallet()
      // const supabase = createClient();
      // const { data, error } = await supabase.rpc('create_wallet', {
      //   p_store_id: '00000000-0000-0000-0000-000000000000',
      //   p_name: walletName.trim(),
      //   p_account_type: mapWalletTypeToAccountType(walletType as WalletType),
      //   p_opening_balance: openingBalance,
      //   p_created_by: userId,
      // });
      await new Promise((resolve) => setTimeout(resolve, 1200));

      const trimmed = walletName.trim();
      setSuccessWalletName(trimmed);
      setSuccessBalance(openingBalance);

      const newWallet: Wallet = {
        id: `acc-${Date.now()}`,
        name: trimmed,
        type: walletType as WalletType,
        openingBalance,
        currentBalance: openingBalance,
      };
      onSuccess(newWallet);

      setShowSuccess(true);
      setIsSubmitting(false);
    },
    [validate, walletName, walletType, openingBalance, onSuccess],
  );

  const handleCloseSuccess = useCallback(() => {
    resetForm();
    onClose();
  }, [resetForm, onClose]);

  const canSubmit =
    walletName.trim().length >= 2 &&
    walletType !== "" &&
    openingBalance >= 0 &&
    !isSubmitting;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-[1px] p-4"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-label="Tambah Dompet Baru"
    >
      <div className="flex w-full max-w-[512px] max-h-[90vh] flex-col overflow-hidden rounded-[2rem] bg-surface-container-lowest shadow-popover">
        {showSuccess ? (
          <div className="flex flex-col items-center px-8 py-10">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-tertiary-container/30">
              <CheckCircle2 className="h-8 w-8 text-tertiary" />
            </div>
            <h2 className="mt-4 text-xl font-semibold text-on-surface">
              Dompet Berhasil Ditambahkan
            </h2>
            <p className="mt-1 text-sm text-on-surface-variant text-center">
              {successBalance > 0
                ? `Dompet ${successWalletName} berhasil ditambahkan dengan saldo awal ${formatCurrency(successBalance)}.`
                : `Dompet ${successWalletName} berhasil ditambahkan.`}
            </p>

            <div className="mt-6 w-full rounded-2xl bg-surface-container-low p-5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-on-surface-variant">Nama Dompet</span>
                <span className="font-medium text-on-surface">
                  {successWalletName}
                </span>
              </div>
              {successBalance > 0 && (
                <div className="mt-3 flex items-center justify-between text-sm">
                  <span className="text-on-surface-variant">
                    Saldo Pembukaan
                  </span>
                  <span className="font-medium text-on-surface">
                    {formatCurrency(successBalance)}
                  </span>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleCloseSuccess}
              className="mt-6 w-full rounded-2xl bg-primary py-3 font-semibold text-on-primary transition hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-primary"
            >
              Tutup
            </button>
          </div>
        ) : (
          <>
            <header className="flex items-center justify-between px-5 py-5 sm:px-8 sm:py-6 border-b border-outline-variant/20">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-container/20">
                  <WalletCards
                    className="h-5 w-5 text-primary"
                    aria-hidden="true"
                  />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-on-surface">
                    Tambah Dompet Baru
                  </h2>
                  <p className="text-sm text-on-surface-variant">
                    Tambah akun kas, bank, atau dompet digital
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup modal tambah dompet"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full hover:bg-surface-container-low focus-visible:ring-2 focus-visible:ring-primary"
              >
                <X
                  className="h-5 w-5 text-on-surface-variant"
                  aria-hidden="true"
                />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto">
              <form
                id="add-wallet-form"
                onSubmit={handleSubmit}
                className="space-y-5 px-5 py-5 sm:px-8 sm:py-6"
              >
                {/* Nama Dompet */}
                <div>
                  <label
                    htmlFor="wallet-name"
                    className="mb-1.5 block text-sm font-medium text-on-surface"
                  >
                    Nama Dompet
                  </label>
                  <input
                    id="wallet-name"
                    ref={nameInputRef}
                    type="text"
                    placeholder="Contoh: Bank BCA, DANA, Kas Toko"
                    value={walletName}
                    onChange={(e) => {
                      setWalletName(e.target.value);
                      if (errors.walletName) {
                        setErrors((prev) => {
                          const next = { ...prev };
                          delete next.walletName;
                          return next;
                        });
                      }
                    }}
                    maxLength={100}
                    className={`w-full rounded-2xl bg-surface-container-low px-4 py-3 text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary ${
                      errors.walletName ? "ring-2 ring-error" : ""
                    }`}
                  />
                  {errors.walletName && (
                    <p className="mt-1.5 text-xs text-error" role="alert">
                      {errors.walletName}
                    </p>
                  )}
                </div>

                {/* Tipe Dompet */}
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-on-surface">
                    Tipe Dompet
                  </label>
                  <div className="grid grid-cols-1 gap-2">
                    {walletTypes.map((wt) => {
                      const Icon = typeIcons[wt.value];
                      const isActive = walletType === wt.value;
                      return (
                        <button
                          key={wt.value}
                          type="button"
                          role="radio"
                          aria-checked={isActive}
                          onClick={() => {
                            setWalletType(wt.value);
                            if (errors.walletType) {
                              setErrors((prev) => {
                                const next = { ...prev };
                                delete next.walletType;
                                return next;
                              });
                            }
                          }}
                          className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-left transition focus-visible:ring-2 focus-visible:ring-primary ${
                            isActive
                              ? "bg-primary text-on-primary shadow-sm"
                              : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container"
                          }`}
                        >
                          <div
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                              isActive
                                ? "bg-white/20"
                                : "bg-white shadow-sm"
                            }`}
                          >
                            <Icon
                              className={`h-4 w-4 ${
                                isActive ? "text-white" : "text-primary"
                              }`}
                              aria-hidden="true"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p
                              className={`text-sm font-medium ${
                                isActive
                                  ? "text-white"
                                  : "text-on-surface"
                              }`}
                            >
                              {wt.label}
                            </p>
                            <p
                              className={`text-xs ${
                                isActive
                                  ? "text-white/80"
                                  : "text-on-surface-variant"
                              }`}
                            >
                              {wt.description}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  {errors.walletType && (
                    <p className="mt-1.5 text-xs text-error" role="alert">
                      {errors.walletType}
                    </p>
                  )}
                </div>

                {/* Saldo Awal */}
                <div>
                  <label
                    htmlFor="opening-balance"
                    className="mb-1.5 block text-sm font-medium text-on-surface"
                  >
                    Saldo Awal
                  </label>
                  <div
                    className={`flex items-center rounded-2xl bg-surface-container-low px-4 transition focus-within:ring-2 focus-within:ring-primary ${
                      errors.openingBalance
                        ? "ring-2 ring-error"
                        : ""
                    }`}
                  >
                    <span className="mr-1 text-sm font-medium text-on-surface-variant">
                      Rp
                    </span>
                    <input
                      id="opening-balance"
                      type="text"
                      inputMode="numeric"
                      placeholder="0"
                      value={openingBalanceInput}
                      onChange={handleBalanceChange}
                      className="w-full bg-transparent py-3 text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none tabular-nums"
                    />
                  </div>
                  {errors.openingBalance && (
                    <p className="mt-1.5 text-xs text-error" role="alert">
                      {errors.openingBalance}
                    </p>
                  )}
                  <p className="mt-1.5 text-xs text-on-surface-variant">
                    Saldo awal akan tercatat sebagai saldo pembukaan periode ini.
                  </p>
                  {openingBalance > 0 && (
                    <p className="mt-1 text-xs font-medium text-primary">
                      Saldo pembukaan: {formatCurrency(openingBalance)}
                    </p>
                  )}
                </div>

                {/* Info Card */}
                {openingBalance > 0 && (
                  <div className="rounded-2xl bg-surface-container-low p-4">
                    <div className="flex items-start gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-container/20">
                        <Info className="h-4 w-4 text-primary" aria-hidden="true" />
                      </div>
                      <div className="min-w-0 flex-1 space-y-1">
                        <p className="text-xs font-medium text-on-surface">
                          Saldo Pembukaan
                        </p>
                        <p className="text-xs text-on-surface-variant">
                          Saldo awal tidak akan dicatat sebagai pemasukan usaha
                          dan tidak memengaruhi laba-rugi.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Integrasi Laporan */}
                <div className="rounded-2xl bg-primary-container/10 p-5 sm:p-6">
                  <div className="flex items-start gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-container/20">
                      <Info className="h-4 w-4 text-primary" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-on-surface-variant">
                        Pastikan data sudah benar. Dompet baru akan otomatis
                        terintegrasi dengan laporan keuangan bulanan Anda.
                      </p>
                    </div>
                  </div>
                </div>
              </form>
            </div>

            <footer className="flex flex-col-reverse gap-3 border-t border-outline-variant/20 bg-surface-container-low px-5 py-4 sm:flex-row sm:justify-end sm:px-8 sm:py-5">
              <button
                type="button"
                onClick={onClose}
                className="rounded-2xl px-6 py-3 text-sm font-medium text-on-surface-variant transition hover:bg-surface-container focus-visible:ring-2 focus-visible:ring-primary"
              >
                Batal
              </button>
              <button
                type="submit"
                form="add-wallet-form"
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
                    Menambahkan...
                  </span>
                ) : (
                  <>
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Tambah Dompet
                  </>
                )}
              </button>
            </footer>
          </>
        )}
      </div>
    </div>
  );
}
