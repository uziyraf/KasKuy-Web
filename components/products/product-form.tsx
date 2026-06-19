"use client";

import { useState, useCallback } from "react";
import { formatCurrency } from "@/lib/formatters/currency";

type Category = { id: string; name: string };

export type ProductFormData = {
  name: string;
  categoryId: string;
  stock: number;
  purchasePrice: number;
  sellingPrice: number;
  stockAdjustmentReason?: string;
};

type Props = {
  mode: "create" | "edit";
  categories: Category[];
  initialData?: Partial<ProductFormData> & { productCode?: string; initialStock?: number };
  onSubmit: (data: ProductFormData) => Promise<void>;
  isSubmitting: boolean;
  generatedCode?: string | null;
  onCategoryChange?: (categoryId: string) => void;
};

export default function ProductForm({
  mode,
  categories,
  initialData,
  onSubmit,
  isSubmitting,
  generatedCode,
  onCategoryChange,
}: Props) {
  const [name, setName] = useState(initialData?.name ?? "");
  const [categoryId, setCategoryId] = useState(initialData?.categoryId ?? "");
  const [stock, setStock] = useState(initialData?.stock ?? initialData?.initialStock ?? 0);
  const [purchasePrice, setPurchasePrice] = useState(initialData?.purchasePrice ?? 0);
  const [sellingPrice, setSellingPrice] = useState(initialData?.sellingPrice ?? 0);
  const [adjustmentReason, setAdjustmentReason] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const nameTrimmed = name.trim();
  const hasStockChanged = mode === "edit" && stock !== (initialData?.stock ?? 0);

  const marginAmount = sellingPrice - purchasePrice;
  const marginPercentage =
    purchasePrice > 0 ? (marginAmount / purchasePrice) * 100 : null;

  const marginColor =
    marginAmount > 0
      ? "text-green-700"
      : marginAmount < 0
        ? "text-red-700"
        : "text-amber-700";

  const validate = useCallback((): boolean => {
    const errs: Record<string, string> = {};

    if (nameTrimmed.length < 2) {
      errs.name = "Nama barang minimal 2 karakter.";
    }

    if (!categoryId) {
      errs.categoryId = "Kategori wajib dipilih.";
    }

    if (stock < 0) {
      errs.stock = "Stok tidak boleh negatif.";
    }

    if (purchasePrice < 0) {
      errs.purchasePrice = "Harga beli tidak boleh negatif.";
    }

    if (sellingPrice <= 0) {
      errs.sellingPrice = "Harga jual harus lebih dari 0.";
    }

    if (hasStockChanged && adjustmentReason.trim().length < 3) {
      errs.adjustmentReason = "Alasan perubahan stok wajib diisi (min. 3 karakter).";
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  }, [nameTrimmed, categoryId, stock, purchasePrice, sellingPrice, hasStockChanged, adjustmentReason]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate() || isSubmitting) return;
    await onSubmit({
      name: nameTrimmed,
      categoryId,
      stock,
      purchasePrice,
      sellingPrice,
      stockAdjustmentReason: hasStockChanged ? adjustmentReason.trim() : undefined,
    });
  };

  const errorClass = (field: string) =>
    errors[field] ? "border-red-400 ring-red-400/20" : "border-transparent focus:border-teal-600 focus:ring-teal-600/20";

  return (
    <form id="product-form" onSubmit={handleSubmit} noValidate className="space-y-5">
      {/* ID Barang */}
      <div>
        <label className="mb-1.5 block text-sm font-medium text-on-surface">
          ID Barang
        </label>
        <div className="relative">
          <input
            type="text"
            readOnly
            value={
              mode === "create"
                ? generatedCode ?? "ID akan dibuat otomatis"
                : initialData?.productCode ?? ""
            }
            className="w-full rounded-xl bg-slate-100 px-4 py-2.5 pr-10 text-sm text-on-surface-variant"
            tabIndex={-1}
          />
        </div>
      </div>

      {/* Kategori */}
      <div>
        <label htmlFor="category" className="mb-1.5 block text-sm font-medium text-on-surface">
          Kategori
        </label>
        {categories.length === 0 ? (
          <p className="text-sm text-on-surface-variant">Belum ada kategori barang.</p>
        ) : (
          <>
            <select
              id="category"
              value={categoryId}
              onChange={(e) => {
                const val = e.target.value;
                setCategoryId(val);
                setErrors((prev) => ({ ...prev, categoryId: "" }));
                onCategoryChange?.(val);
              }}
              className={`w-full rounded-xl bg-blue-50 px-4 py-2.5 text-sm text-on-surface outline-none ring-2 ring-transparent transition ${errorClass("categoryId")}`}
            >
              <option value="">Pilih kategori</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            {errors.categoryId && (
              <p className="mt-1 text-xs text-red-600" role="alert">{errors.categoryId}</p>
            )}
          </>
        )}
      </div>

      {/* Nama Barang */}
      <div>
        <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-on-surface">
          Nama Barang
        </label>
        <input
          id="name"
          type="text"
          placeholder="Contoh: Beras Premium 5kg"
          value={name}
          onChange={(e) => { setName(e.target.value); setErrors((prev) => ({ ...prev, name: "" })); }}
          maxLength={100}
          className={`w-full rounded-xl bg-blue-50 px-4 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant/60 outline-none ring-2 ring-transparent transition ${errorClass("name")}`}
        />
        {errors.name && (
          <p className="mt-1 text-xs text-red-600" role="alert">{errors.name}</p>
        )}
      </div>

      {/* Jumlah Stok */}
      <div>
        <label htmlFor="stock-stepper" className="mb-1.5 block text-sm font-medium text-on-surface">
          {mode === "create" ? "Jumlah Stok" : "Jumlah Stok"}
        </label>

        {mode === "edit" && (
          <p className="mb-2 text-xs text-on-surface-variant">
            Stok saat ini: <strong className="tabular-nums">{initialData?.stock ?? 0}</strong>
          </p>
        )}

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setStock(Math.max(0, stock - 1))}
            disabled={stock <= 0}
            aria-label="Kurangi stok"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-on-surface transition hover:bg-blue-100 disabled:opacity-40"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14" /></svg>
          </button>

          <input
            id="stock-stepper"
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            value={stock}
            onChange={(e) => {
              const v = parseInt(e.target.value, 10);
              if (!isNaN(v) && v >= 0) setStock(v);
            }}
            className="w-20 rounded-xl bg-blue-50 px-3 py-2.5 text-center text-sm font-semibold text-on-surface tabular-nums outline-none ring-2 ring-transparent focus:border-teal-600 focus:ring-teal-600/20"
          />

          <button
            type="button"
            onClick={() => setStock(stock + 1)}
            aria-label="Tambah stok"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-on-surface transition hover:bg-blue-100"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14" /></svg>
          </button>

          {stock > 0 && (
            <span className="text-xs text-on-surface-variant">
              +1 stok
            </span>
          )}
        </div>
        {errors.stock && (
          <p className="mt-1 text-xs text-red-600" role="alert">{errors.stock}</p>
        )}
      </div>

      {/* Alasan perubahan stok (edit mode, only when stock changes) */}
      {mode === "edit" && hasStockChanged && (
        <div>
          <label htmlFor="adjustment-reason" className="mb-1.5 block text-sm font-medium text-on-surface">
            Alasan perubahan stok
          </label>
          <select
            id="adjustment-reason"
            value={adjustmentReason}
            onChange={(e) => { setAdjustmentReason(e.target.value); setErrors((prev) => ({ ...prev, adjustmentReason: "" })); }}
            className={`w-full rounded-xl bg-blue-50 px-4 py-2.5 text-sm text-on-surface outline-none ring-2 ring-transparent transition ${errorClass("adjustmentReason")}`}
          >
            <option value="">Pilih alasan</option>
            <option value="Koreksi hasil stok opname">Koreksi hasil stok opname</option>
            <option value="Barang rusak">Barang rusak</option>
            <option value="Barang hilang">Barang hilang</option>
            <option value="Kesalahan input">Kesalahan input</option>
            <option value="Penyesuaian lainnya">Penyesuaian lainnya</option>
          </select>
          {errors.adjustmentReason && (
            <p className="mt-1 text-xs text-red-600" role="alert">{errors.adjustmentReason}</p>
          )}
        </div>
      )}

      {/* Harga Beli */}
      <div>
        <label htmlFor="purchase-price" className="mb-1.5 block text-sm font-medium text-on-surface">
          Harga Beli
        </label>
        <div className="relative">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-medium text-on-surface-variant">
            Rp
          </span>
          <input
            id="purchase-price"
            type="text"
            inputMode="numeric"
            value={purchasePrice === 0 ? "" : purchasePrice.toLocaleString("id-ID")}
            onChange={(e) => {
              const raw = e.target.value.replace(/\D/g, "");
              setPurchasePrice(raw === "" ? 0 : parseInt(raw, 10));
              setErrors((prev) => ({ ...prev, purchasePrice: "" }));
            }}
            placeholder="0"
            className={`w-full rounded-xl bg-blue-50 py-2.5 pl-10 pr-4 text-sm text-on-surface placeholder:text-on-surface-variant/60 outline-none ring-2 ring-transparent transition tabular-nums ${errorClass("purchasePrice")}`}
          />
        </div>
        {errors.purchasePrice && (
          <p className="mt-1 text-xs text-red-600" role="alert">{errors.purchasePrice}</p>
        )}
      </div>

      {/* Harga Jual */}
      <div>
        <label htmlFor="selling-price" className="mb-1.5 block text-sm font-medium text-on-surface">
          Harga Jual
        </label>
        <div className="relative">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-medium text-on-surface-variant">
            Rp
          </span>
          <input
            id="selling-price"
            type="text"
            inputMode="numeric"
            value={sellingPrice === 0 ? "" : sellingPrice.toLocaleString("id-ID")}
            onChange={(e) => {
              const raw = e.target.value.replace(/\D/g, "");
              setSellingPrice(raw === "" ? 0 : parseInt(raw, 10));
              setErrors((prev) => ({ ...prev, sellingPrice: "" }));
            }}
            placeholder="0"
            className={`w-full rounded-xl bg-blue-50 py-2.5 pl-10 pr-4 text-sm text-on-surface placeholder:text-on-surface-variant/60 outline-none ring-2 ring-transparent transition tabular-nums ${errorClass("sellingPrice")}`}
          />
        </div>
        {errors.sellingPrice && (
          <p className="mt-1 text-xs text-red-600" role="alert">{errors.sellingPrice}</p>
        )}
      </div>

      {/* Margin preview */}
      {sellingPrice > 0 && (
        <div className="rounded-xl bg-surface-container-low p-3">
          <p className="text-xs font-medium text-on-surface-variant">Estimasi Margin</p>
          <p className={`mt-0.5 text-sm font-semibold tabular-nums ${marginColor}`}>
            {formatCurrency(marginAmount)}
            {marginPercentage !== null && (
              <span className="ml-1.5 font-normal">
                &bull; {marginPercentage.toFixed(1)}%
              </span>
            )}
          </p>
          {marginAmount < 0 && (
            <p className="mt-0.5 text-xs text-red-600">
              Harga jual lebih rendah dari harga beli. Transaksi dapat menghasilkan kerugian.
            </p>
          )}
        </div>
      )}

      {/* Hidden submit trigger */}
      <button type="submit" className="hidden" />
    </form>
  );
}
