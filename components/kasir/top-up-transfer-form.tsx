"use client";

import { useState, useCallback, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  WalletCards,
  X,
  ChevronDown,
} from "lucide-react";
import ServiceSelector, { type ServiceType } from "./service-selector";
import QuickAmountChips from "./quick-amount-chips";

const SERVICE_DEFAULT_FEES: Record<ServiceType, number> = {
  topup: 2500,
  qris: 0,
  transfer: 5000,
};

const E_WALLETS = ["DANA", "OVO", "GoPay", "ShopeePay", "LinkAja"];

const BANKS = [
  "BCA",
  "BRI",
  "BNI",
  "Mandiri",
  "Bank Syariah Indonesia",
  "Bank Lainnya",
];

const QUICK_AMOUNTS = [50000, 100000, 200000, 500000];

function formatNumber(value: number): string {
  return new Intl.NumberFormat("id-ID").format(value);
}

function parseInput(str: string): number {
  return Number(str.replace(/\D/g, ""));
}

export default function TopUpTransferForm() {
  const router = useRouter();

  const [serviceType, setServiceType] = useState<ServiceType>("topup");
  const [amount, setAmount] = useState(50000);
  const [amountInput, setAmountInput] = useState("50000");
  const [adminFee, setAdminFee] = useState(2500);
  const [adminFeeInput, setAdminFeeInput] = useState("2.500");
  const [provider, setProvider] = useState("DANA");
  const [customerTarget, setCustomerTarget] = useState("");
  const [customerTargetError, setCustomerTargetError] = useState("");
  const [merchantName, setMerchantName] = useState("");
  const [merchantNameError, setMerchantNameError] = useState("");
  const [bank, setBank] = useState("BCA");
  const [accountNumber, setAccountNumber] = useState("");
  const [accountNumberError, setAccountNumberError] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [recipientNameError, setRecipientNameError] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successData, setSuccessData] = useState<{
    serviceType: ServiceType;
    provider?: string;
    customerTarget: string;
    amount: number;
    adminFee: number;
    total: number;
  } | null>(null);

  const safeAdminFee = Number.isFinite(adminFee) ? Math.max(0, adminFee) : 0;
  const totalPayment = amount + safeAdminFee;

  const ADMIN_FEE_OPTIONS = [1000, 2000, 2500, 5000, 10000];

  const handleAmountInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value;
      const numeric = parseInput(raw);
      if (raw === "" || raw === "0") {
        setAmountInput("");
        setAmount(0);
        return;
      }
      if (!isNaN(numeric) && numeric >= 0) {
        setAmount(numeric);
        setAmountInput(formatNumber(numeric));
      }
    },
    [],
  );

  const handleAmountBlur = useCallback(() => {
    if (amount === 0) {
      setAmountInput("");
    } else {
      setAmountInput(formatNumber(amount));
    }
  }, [amount]);

  const handleChipSelect = useCallback((value: number) => {
    setAmount(value);
    setAmountInput(formatNumber(value));
  }, []);

  const handleServiceChange = useCallback((type: ServiceType) => {
    setServiceType(type);
    const fee = SERVICE_DEFAULT_FEES[type];
    setAdminFee(fee);
    setAdminFeeInput(fee > 0 ? formatNumber(fee) : "");
  }, []);

  const handleAdminFeeChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value.replace(/\D/g, "");
      if (raw === "") {
        setAdminFeeInput("");
        setAdminFee(0);
        return;
      }
      const numeric = parseInt(raw, 10);
      if (!isNaN(numeric) && numeric >= 0) {
        setAdminFee(numeric);
        setAdminFeeInput(formatNumber(numeric));
      }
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

  const validate = useCallback((): boolean => {
    let valid = true;

    if (serviceType === "topup") {
      if (!customerTarget.trim()) {
        setCustomerTargetError("Nomor HP / ID wajib diisi");
        valid = false;
      } else if (customerTarget.trim().length < 8) {
        setCustomerTargetError("Nomor HP / ID minimal 8 karakter");
        valid = false;
      } else {
        setCustomerTargetError("");
      }
    }

    if (serviceType === "qris") {
      if (!merchantName.trim()) {
        setMerchantNameError("Nama merchant wajib diisi");
        valid = false;
      } else {
        setMerchantNameError("");
      }
    }

    if (serviceType === "transfer") {
      if (!accountNumber.trim()) {
        setAccountNumberError("Nomor rekening wajib diisi");
        valid = false;
      } else if (accountNumber.trim().length < 5) {
        setAccountNumberError("Nomor rekening minimal 5 digit");
        valid = false;
      } else {
        setAccountNumberError("");
      }

      if (!recipientName.trim()) {
        setRecipientNameError("Nama penerima wajib diisi");
        valid = false;
      } else {
        setRecipientNameError("");
      }
    }

    if (amount < 1000) {
      valid = false;
    }

    return valid;
  }, [serviceType, customerTarget, merchantName, accountNumber, recipientName, amount]);

  const handleSubmit = useCallback(
    async (e: FormEvent) => {
      e.preventDefault();
      if (!validate()) return;
      setIsSubmitting(true);

      const customerTargetValue =
        serviceType === "topup"
          ? customerTarget.trim()
          : serviceType === "qris"
            ? merchantName.trim()
            : accountNumber.trim();

      const payload = {
        serviceType,
        provider: serviceType === "topup" ? provider : serviceType === "transfer" ? bank : undefined,
        customerTarget: customerTargetValue,
        recipientName:
          serviceType === "transfer" ? recipientName.trim() : undefined,
        amount,
        adminFee: safeAdminFee,
        total: totalPayment,
        notes: notes.trim() || undefined,
        status: "success" as const,
        createdAt: new Date().toISOString(),
      };

      // TODO: Hubungkan dengan service/API layer untuk menyimpan transaksi.
      // Database tabel transaksi jasa akan diimplementasikan pada tahap berikutnya.
      await new Promise((resolve) => setTimeout(resolve, 1200));

      setSuccessData(payload);
      setShowSuccess(true);
      setIsSubmitting(false);
    },
    [
      serviceType,
      provider,
      bank,
      customerTarget,
      merchantName,
      accountNumber,
      recipientName,
      amount,
      safeAdminFee,
      totalPayment,
      notes,
      validate,
    ],
  );

  const resetForm = useCallback(() => {
    setServiceType("topup");
    setAmount(50000);
    setAmountInput("50000");
    setAdminFee(2500);
    setAdminFeeInput("2.500");
    setProvider("DANA");
    setCustomerTarget("");
    setCustomerTargetError("");
    setMerchantName("");
    setMerchantNameError("");
    setBank("BCA");
    setAccountNumber("");
    setAccountNumberError("");
    setRecipientName("");
    setRecipientNameError("");
    setNotes("");
    setShowSuccess(false);
    setSuccessData(null);
  }, []);

  if (showSuccess && successData) {
    const serviceLabel =
      successData.serviceType === "topup"
        ? "Top Up"
        : successData.serviceType === "qris"
          ? "Pembayaran QRIS"
          : "Transfer";

    return (
      <div className="mx-auto w-full max-w-[420px] rounded-[20px] bg-surface-container-lowest p-6 font-mono text-sm text-on-surface shadow-card">
        <header className="border-b border-dashed border-outline-variant/40 pb-4 text-center">
          <p className="text-base font-black tracking-[0.2em] text-on-surface">KASKUY POS</p>
          <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-on-surface-variant">Nota Pembelian</p>
          <h2 className="mt-4 text-lg font-black text-on-surface">TRANSAKSI BERHASIL</h2>
        </header>

        <dl className="space-y-2 border-b border-dashed border-outline-variant/40 py-4 text-xs">
          <div className="flex justify-between gap-4">
            <dt>Layanan</dt>
            <dd className="text-right font-semibold">{serviceLabel}</dd>
          </div>
          {successData.provider && (
            <div className="flex justify-between gap-4">
              <dt>Provider</dt>
              <dd className="text-right font-semibold">{successData.provider}</dd>
            </div>
          )}
          <div className="flex justify-between gap-4">
            <dt>Target</dt>
            <dd className="text-right font-semibold">{successData.customerTarget}</dd>
          </div>
        </dl>

        <section className="border-b border-dashed border-outline-variant/40 py-4" aria-label="Detail pembelian">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-bold uppercase text-on-surface">{serviceLabel}</p>
              <p className="mt-1 text-xs text-on-surface-variant">
                {successData.serviceType === "topup" && "Nominal Top Up"}
                {successData.serviceType === "qris" && "Nominal QRIS"}
                {successData.serviceType === "transfer" && "Nominal Transfer"}
              </p>
            </div>
            <p className="shrink-0 font-bold text-on-surface">Rp{formatNumber(successData.amount)}</p>
          </div>
          <div className="mt-3 flex justify-between gap-4 text-xs">
            <span>Biaya Admin</span>
            <span className="font-semibold">Rp{formatNumber(successData.adminFee)}</span>
          </div>
        </section>

        <dl className="space-y-2 border-b border-dashed border-outline-variant/40 py-4">
          <div className="flex justify-between gap-4 text-base font-black text-on-surface">
            <dt>TOTAL</dt>
            <dd>Rp{formatNumber(successData.total)}</dd>
          </div>
        </dl>

        <p className="py-4 text-center text-xs leading-5 text-on-surface-variant">
          Terima kasih telah bertransaksi di KasKuy.
          <br />
          Simpan nota ini sebagai bukti pembayaran.
        </p>

        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={resetForm}
            className="rounded-2xl bg-primary py-3 font-semibold text-on-primary transition hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-primary"
          >
            Transaksi Baru
          </button>
          <button
            type="button"
            onClick={() => router.push("/dashboard")}
            className="rounded-2xl bg-surface-container-low py-3 font-semibold text-primary transition hover:bg-surface-container focus-visible:ring-2 focus-visible:ring-primary"
          >
            Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[640px]">
      <div className="rounded-[2rem] bg-surface-container-lowest shadow-card">
        <div className="relative px-5 pb-4 pt-5 sm:px-8 sm:pt-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-container/20">
              <WalletCards className="h-5 w-5 text-primary" aria-hidden="true" />
            </div>
            <div className="flex-1">
              <h1 className="text-xl font-semibold text-on-surface lg:text-2xl">
                Top Up & Transfer
              </h1>
              <p className="text-sm text-on-surface-variant">
                Pilih jenis layanan transaksi Anda
              </p>
            </div>
            <button
              type="button"
              onClick={() => router.push("/dashboard")}
              aria-label="Tutup"
              className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-surface-container-low focus-visible:ring-2 focus-visible:ring-primary"
            >
              <X className="h-5 w-5 text-on-surface-variant" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="border-t border-outline-variant/20" />

        <form onSubmit={handleSubmit} className="space-y-6 px-5 py-5 sm:px-8 sm:py-6">
          <ServiceSelector value={serviceType} onChange={handleServiceChange} />

          {/* Top Up fields */}
          {serviceType === "topup" && (
            <div className="space-y-5">
              <div>
                <label
                  htmlFor="wallet"
                  className="mb-1.5 block text-sm font-medium text-on-surface"
                >
                  E-Wallet
                </label>
                <div className="relative">
                  <select
                    id="wallet"
                    value={provider}
                    onChange={(e) => setProvider(e.target.value)}
                    className="w-full appearance-none rounded-2xl bg-surface-container-low px-4 py-3 pr-10 text-sm text-on-surface focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    {E_WALLETS.map((w) => (
                      <option key={w} value={w}>
                        {w}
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
                  htmlFor="customer-target"
                  className="mb-1.5 block text-sm font-medium text-on-surface"
                >
                  Nomor HP / ID
                </label>
                <input
                  id="customer-target"
                  type="text"
                  inputMode="numeric"
                  placeholder="08xx xxxx xxxx"
                  value={customerTarget}
                  onChange={(e) => {
                    setCustomerTarget(e.target.value);
                    if (customerTargetError) setCustomerTargetError("");
                  }}
                  className={`w-full rounded-2xl bg-surface-container-low px-4 py-3 text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary ${customerTargetError ? "ring-2 ring-error" : ""
                    }`}
                  aria-invalid={!!customerTargetError}
                  aria-describedby={
                    customerTargetError ? "target-error" : undefined
                  }
                />
                {customerTargetError && (
                  <p id="target-error" className="mt-1.5 text-xs text-error" role="alert">
                    {customerTargetError}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* QRIS fields */}
          {serviceType === "qris" && (
            <div className="space-y-5">
              <div>
                <label
                  htmlFor="merchant-name"
                  className="mb-1.5 block text-sm font-medium text-on-surface"
                >
                  Nama Merchant
                </label>
                <input
                  id="merchant-name"
                  type="text"
                  placeholder="Nama toko atau merchant"
                  value={merchantName}
                  onChange={(e) => {
                    setMerchantName(e.target.value);
                    if (merchantNameError) setMerchantNameError("");
                  }}
                  className={`w-full rounded-2xl bg-surface-container-low px-4 py-3 text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary ${merchantNameError ? "ring-2 ring-error" : ""
                    }`}
                  aria-invalid={!!merchantNameError}
                  aria-describedby={
                    merchantNameError ? "merchant-error" : undefined
                  }
                />
                {merchantNameError && (
                  <p id="merchant-error" className="mt-1.5 text-xs text-error" role="alert">
                    {merchantNameError}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Transfer fields */}
          {serviceType === "transfer" && (
            <div className="space-y-5">
              <div>
                <label
                  htmlFor="bank"
                  className="mb-1.5 block text-sm font-medium text-on-surface"
                >
                  Bank Tujuan
                </label>
                <div className="relative">
                  <select
                    id="bank"
                    value={bank}
                    onChange={(e) => setBank(e.target.value)}
                    className="w-full appearance-none rounded-2xl bg-surface-container-low px-4 py-3 pr-10 text-sm text-on-surface focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    {BANKS.map((b) => (
                      <option key={b} value={b}>
                        {b}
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
                  htmlFor="account-number"
                  className="mb-1.5 block text-sm font-medium text-on-surface"
                >
                  Nomor Rekening
                </label>
                <input
                  id="account-number"
                  type="text"
                  inputMode="numeric"
                  placeholder="Masukkan nomor rekening"
                  value={accountNumber}
                  onChange={(e) => {
                    setAccountNumber(e.target.value);
                    if (accountNumberError) setAccountNumberError("");
                  }}
                  className={`w-full rounded-2xl bg-surface-container-low px-4 py-3 text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary ${accountNumberError ? "ring-2 ring-error" : ""
                    }`}
                  aria-invalid={!!accountNumberError}
                  aria-describedby={
                    accountNumberError ? "account-error" : undefined
                  }
                />
                {accountNumberError && (
                  <p id="account-error" className="mt-1.5 text-xs text-error" role="alert">
                    {accountNumberError}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="recipient-name"
                  className="mb-1.5 block text-sm font-medium text-on-surface"
                >
                  Nama Penerima
                </label>
                <input
                  id="recipient-name"
                  type="text"
                  placeholder="Nama pemilik rekening"
                  value={recipientName}
                  onChange={(e) => {
                    setRecipientName(e.target.value);
                    if (recipientNameError) setRecipientNameError("");
                  }}
                  className={`w-full rounded-2xl bg-surface-container-low px-4 py-3 text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary ${recipientNameError ? "ring-2 ring-error" : ""
                    }`}
                  aria-invalid={!!recipientNameError}
                  aria-describedby={
                    recipientNameError ? "recipient-error" : undefined
                  }
                />
                {recipientNameError && (
                  <p id="recipient-error" className="mt-1.5 text-xs text-error" role="alert">
                    {recipientNameError}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Amount */}
          <div>
            <label
              htmlFor="amount"
              className="mb-1.5 block text-sm font-medium text-on-surface"
            >
              Jumlah Rupiah
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-medium text-on-surface-variant">
                Rp
              </span>
              <input
                id="amount"
                type="text"
                inputMode="numeric"
                placeholder="0"
                value={amountInput}
                onChange={handleAmountInputChange}
                onBlur={handleAmountBlur}
                className="w-full rounded-2xl bg-surface-container-low py-3 pl-10 pr-4 text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div className="mt-3">
              <QuickAmountChips
                amounts={QUICK_AMOUNTS}
                selected={amount}
                onSelect={handleChipSelect}
                formatValue={formatNumber}
              />
            </div>
          </div>

          {/* Biaya Admin */}
          <div>
            <label
              htmlFor="admin-fee"
              className="mb-1.5 block text-sm font-medium text-on-surface"
            >
              Biaya Admin
            </label>
            <p className="mb-2 text-xs text-on-surface-variant">
              Biaya layanan yang dibayarkan pelanggan.
            </p>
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
                  Rp{formatNumber(fee)}
                </button>
              ))}
            </div>
          </div>

          {/* Notes */}
          {(serviceType === "qris" || serviceType === "transfer") && (
            <div>
              <label
                htmlFor="notes"
                className="mb-1.5 block text-sm font-medium text-on-surface"
              >
                Catatan
                <span className="ml-1 text-on-surface-variant">(opsional)</span>
              </label>
              <input
                id="notes"
                type="text"
                placeholder="Catatan transaksi"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-2xl bg-surface-container-low px-4 py-3 text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          )}

          {/* Ringkasan */}
          <div className="rounded-2xl bg-surface-container-low p-5">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
              Ringkasan Pembayaran
            </p>
            <div className="flex justify-between text-sm">
              <span className="text-on-surface-variant">
                {serviceType === "topup" && "Nominal Top Up"}
                {serviceType === "qris" && "Nominal QRIS"}
                {serviceType === "transfer" && "Nominal Transfer"}
              </span>
              <span className="font-medium text-on-surface">
                Rp{formatNumber(amount)}
              </span>
            </div>
            <div className="mt-2 flex justify-between text-sm">
              <span className="text-on-surface-variant">Biaya Admin</span>
              <span className="font-medium text-on-surface">
                Rp{formatNumber(safeAdminFee)}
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

          {/* Footer */}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={resetForm}
              className="rounded-2xl px-6 py-3 text-sm font-medium text-primary transition hover:bg-surface-container-low focus-visible:ring-2 focus-visible:ring-primary"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting || amount < 1000}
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
      </div>
    </div>
  );
}
