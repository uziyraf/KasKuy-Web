"use client";

import { useState, useEffect, useCallback, useRef, type FormEvent } from "react";
import {
  Fuel,
  X,
  ChevronDown,
  CheckCircle2,
} from "lucide-react";

const ADMIN_FEE_OPTIONS = [0, 1000, 2000, 5000];

type FuelCashierFormProps = {
  onClose: () => void;
  onSuccess?: (transaction: {
    serviceType: string;
    customer: string;
    paymentMethod: string;
    sourceFund: string;
    serviceDetail: string;
    totalPayment: string;
  }) => void;
};

const FUEL_TYPES = [
  { label: "Pertalite", price: 10000 },
  { label: "Pertamax", price: 12950 },
  { label: "Pertamax Turbo", price: 14400 },
  { label: "Dexlite", price: 13200 },
  { label: "Pertamina Dex", price: 14600 },
  { label: "Biosolar", price: 6800 },
];

function formatNumber(value: number): string {
  return new Intl.NumberFormat("id-ID").format(value);
}

function parseLiters(str: string): number {
  const normalized = str.replace(",", ".");
  const val = parseFloat(normalized);
  return isNaN(val) ? 0 : val;
}

export default function FuelCashierForm({ onClose, onSuccess }: FuelCashierFormProps) {
  const [fuelType, setFuelType] = useState("Pertalite");
  const [litersInput, setLitersInput] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successData, setSuccessData] = useState<{
    fuelType: string;
    liters: number;
    pricePerLiter: number;
    subtotal: number;
    adminFee: number;
    totalPayment: number;
  } | null>(null);

  const fuelPrice = FUEL_TYPES.find((f) => f.label === fuelType)?.price ?? 0;
  const literValue = parseLiters(litersInput);
  const subtotal = literValue * fuelPrice;
  const [adminFee, setAdminFee] = useState(0);
  const [adminFeeInput, setAdminFeeInput] = useState("");
  const totalPayment = subtotal + adminFee;

  const dialogRef = useRef<HTMLDivElement>(null);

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

  const handleBackdropClick = useCallback(
    (e: React.MouseEvent) => {
      if (e.target === e.currentTarget && !isSubmitting) {
        onClose();
      }
    },
    [onClose, isSubmitting],
  );

  const handleLitersChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value;
      const cleaned = raw.replace(/[^0-9.,]/g, "");
      setLitersInput(cleaned);
    },
    [],
  );

  const handleAdminFeeChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value.replace(/\D/g, "");
      if (raw === "") {
        setAdminFeeInput("");
        setAdminFee(0);
        return;
      }
      const numeric = parseInt(raw, 10);
      setAdminFee(numeric);
      setAdminFeeInput(formatNumber(numeric));
    },
    [],
  );

  const handleAdminFeeBlur = useCallback(() => {
    if (adminFee === 0) {
      setAdminFeeInput("");
    } else {
      setAdminFeeInput(formatNumber(adminFee));
    }
  }, [adminFee]);

  const handleAdminFeeChip = useCallback((fee: number) => {
    setAdminFee(fee);
    setAdminFeeInput(fee > 0 ? formatNumber(fee) : "");
  }, []);

  const handleSubmit = useCallback(
    async (e: FormEvent) => {
      e.preventDefault();
      if (literValue <= 0) return;
      setIsSubmitting(true);

      // TODO: Hubungkan dengan service/API layer untuk menyimpan transaksi bensin.
      await new Promise((resolve) => setTimeout(resolve, 1200));

      const successPayload = {
        fuelType,
        liters: literValue,
        pricePerLiter: fuelPrice,
        subtotal,
        adminFee,
        totalPayment,
      };

      if (onSuccess) {
        onSuccess({
          serviceType: "Bensin",
          customer: notes.trim() || "Pelanggan Umum",
          paymentMethod: "Tunai",
          sourceFund: "Kas Utama",
          serviceDetail: `${fuelType} • ${literValue.toFixed(1)} liter`,
          totalPayment: `Rp${formatNumber(totalPayment)}`,
        });
        setFuelType("Pertalite");
        setLitersInput("");
        setNotes("");
        setAdminFee(0);
        setAdminFeeInput("");
      } else {
        setSuccessData(successPayload);
        setShowSuccess(true);
      }
      setIsSubmitting(false);
    },
    [literValue, fuelType, fuelPrice, subtotal, adminFee, totalPayment, notes, onSuccess],
  );

  const resetForm = useCallback(() => {
    setFuelType("Pertalite");
    setLitersInput("");
    setNotes("");
    setAdminFee(0);
    setAdminFeeInput("");
    setShowSuccess(false);
    setSuccessData(null);
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-[1px] p-4"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-label="Kasir Bensin"
    >
      <div
        ref={dialogRef}
        className="flex w-full max-w-[512px] max-h-[90vh] flex-col overflow-y-auto rounded-[2rem] bg-surface-container-lowest shadow-popover"
      >
        {showSuccess && successData ? (
          <div className="flex flex-col items-center px-8 py-10">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-tertiary-container/30">
              <CheckCircle2 className="h-8 w-8 text-tertiary" />
            </div>
            <h2 className="mt-4 text-xl font-semibold text-on-surface">
              Transaksi Berhasil
            </h2>
            <p className="mt-1 text-sm text-on-surface-variant text-center">
              {successData.fuelType} — {successData.liters.toFixed(1)} liter
            </p>

            <div className="mt-6 w-full space-y-3 rounded-2xl bg-surface-container-low p-5">
              <div className="flex justify-between text-sm">
                <span className="text-on-surface-variant">Jenis BBM</span>
                <span className="font-medium text-on-surface">
                  {successData.fuelType}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-on-surface-variant">Volume</span>
                <span className="font-medium text-on-surface">
                  {successData.liters.toFixed(1)} L
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-on-surface-variant">
                  Harga per Liter
                </span>
                <span className="font-medium text-on-surface">
                  Rp{formatNumber(successData.pricePerLiter)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-on-surface-variant">Biaya Admin</span>
                <span className="font-medium text-on-surface">
                  Rp{formatNumber(successData.adminFee)}
                </span>
              </div>
              <div className="border-t border-outline-variant/20 pt-3">
                <div className="flex justify-between">
                  <span className="text-base font-semibold text-on-surface">
                    Total Bayar
                  </span>
                  <span className="text-base font-bold text-primary">
                    Rp{formatNumber(successData.totalPayment)}
                  </span>
                </div>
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
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary-container/20">
                <Fuel className="h-5 w-5 text-secondary" aria-hidden="true" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-semibold text-on-surface">
                  Kasir Bensin
                </h2>
                <p className="text-sm text-on-surface-variant">
                  Input transaksi pembelian BBM
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup"
                className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-surface-container-low focus-visible:ring-2 focus-visible:ring-primary"
              >
                <X className="h-5 w-5 text-on-surface-variant" aria-hidden="true" />
              </button>
            </div>

            <div className="border-t border-outline-variant/20" />

            <form
              onSubmit={handleSubmit}
              className="space-y-5 px-5 py-5 sm:px-8 sm:py-6"
            >
              <div>
                <label
                  htmlFor="fuel-type"
                  className="mb-1.5 block text-sm font-medium text-on-surface"
                >
                  Jenis BBM
                </label>
                <div className="relative">
                  <select
                    id="fuel-type"
                    value={fuelType}
                    onChange={(e) => setFuelType(e.target.value)}
                    className="w-full appearance-none rounded-2xl bg-surface-container-low px-4 py-3 pr-10 text-sm text-on-surface focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    {FUEL_TYPES.map((ft) => (
                      <option key={ft.label} value={ft.label}>
                        {ft.label} — Rp{formatNumber(ft.price)}/L
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-on-surface-variant"
                    aria-hidden="true"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="liters"
                  className="mb-1.5 block text-sm font-medium text-on-surface"
                >
                  Jumlah (Liter)
                </label>
                <input
                  id="liters"
                  type="text"
                  inputMode="decimal"
                  placeholder="0,0"
                  value={litersInput}
                  onChange={handleLitersChange}
                  className="w-full rounded-2xl bg-surface-container-low px-4 py-3 text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary"
                />
                {literValue > 0 && (
                  <div className="mt-2 flex items-center justify-between rounded-xl bg-surface-container-low px-4 py-2 text-sm">
                    <span className="text-on-surface-variant">
                      Harga per Liter
                    </span>
                    <span className="font-medium text-on-surface">
                      Rp{formatNumber(fuelPrice)}
                    </span>
                  </div>
                )}
              </div>

              <div>
                <label
                  htmlFor="notes"
                  className="mb-1.5 block text-sm font-medium text-on-surface"
                >
                  Catatan
                  <span className="ml-1 text-on-surface-variant">
                    (opsional)
                  </span>
                </label>
                <input
                  id="notes"
                  type="text"
                  placeholder="Plat nomor kendaraan atau keterangan"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-2xl bg-surface-container-low px-4 py-3 text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-fee"
                  className="mb-1.5 block text-sm font-medium text-on-surface"
                >
                  Biaya Admin
                  <span className="ml-1 text-on-surface-variant">
                    (opsional)
                  </span>
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-medium text-on-surface-variant">
                    Rp
                  </span>
                  <input
                    id="admin-fee"
                    type="text"
                    inputMode="numeric"
                    placeholder="0"
                    value={adminFeeInput}
                    onChange={handleAdminFeeChange}
                    onBlur={handleAdminFeeBlur}
                    className="w-full rounded-2xl bg-blue-50 py-3 pl-10 pr-4 text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus-within:border-teal-600 border border-transparent"
                  />
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {ADMIN_FEE_OPTIONS.map((fee) => (
                    <button
                      key={fee}
                      type="button"
                      onClick={() => handleAdminFeeChip(fee)}
                      className={`rounded-full px-4 py-1.5 text-sm font-medium transition-all focus-visible:ring-2 focus-visible:ring-primary ${adminFee === fee
                        ? "bg-primary text-on-primary shadow-sm"
                        : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container"
                        }`}
                    >
                      {fee === 0
                        ? "Tanpa Admin"
                        : `Rp${formatNumber(fee)}`}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-surface-container-low p-5">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                  Ringkasan Pembayaran
                </p>
                <div className="flex justify-between text-sm">
                  <span className="text-on-surface-variant">
                    Subtotal Bensin
                  </span>
                  <span className="font-medium text-on-surface">
                    Rp{formatNumber(subtotal)}
                  </span>
                </div>
                <div className="mt-2 flex justify-between text-sm">
                  <span className="text-on-surface-variant">
                    Biaya Admin
                  </span>
                  <span className="font-medium text-on-surface">
                    Rp{formatNumber(adminFee)}
                  </span>
                </div>
                <div className="my-3 border-t border-outline-variant/20" />
                <div className="flex justify-between">
                  <span className="text-base font-semibold text-on-surface">
                    Total Bayar
                  </span>
                  <span className="text-base font-bold text-primary">
                    Rp{formatNumber(totalPayment)}
                  </span>
                </div>
              </div>

              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-2xl px-6 py-3 text-sm font-medium text-primary transition hover:bg-surface-container-low focus-visible:ring-2 focus-visible:ring-primary"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || literValue <= 0}
                  className="rounded-2xl bg-primary px-6 py-3 text-sm font-semibold text-on-primary shadow-sm transition hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50"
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
                    "Simpan Transaksi"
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
