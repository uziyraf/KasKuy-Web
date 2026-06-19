"use client";

import { useState } from "react";
import { PackagePlus, X, Save } from "lucide-react";
import ProductForm from "./product-form";
import type { ProductFormData } from "./product-form";
import type { InventoryProduct } from "@/lib/data/inventory";

type Category = { id: string; name: string };

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: InventoryProduct;
  categories: Category[];
  onSuccess: (updated: InventoryProduct) => void;
};

export default function EditProductDialog({
  open,
  onOpenChange,
  product,
  categories,
  onSuccess,
}: Props) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (data: ProductFormData) => {
    setIsSubmitting(true);

    const cat = categories.find((c) => c.id === data.categoryId);

    await new Promise((r) => setTimeout(r, 500));

    const updated: InventoryProduct = {
      ...product,
      name: data.name,
      categoryId: data.categoryId,
      categoryName: cat?.name ?? product.categoryName,
      purchasePrice: data.purchasePrice,
      sellingPrice: data.sellingPrice,
      stock: data.stock,
    };

    onSuccess(updated);
    setIsSubmitting(false);
    onOpenChange(false);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-[1px] p-4">
      <div className="flex w-[calc(100%-2rem)] max-w-lg max-h-[90vh] flex-col overflow-hidden rounded-3xl bg-white shadow-popover">
        {/* Header */}
        <header className="flex items-start gap-3 px-6 pt-6 pb-4 sm:px-8 sm:pt-8">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-400/20">
            <PackagePlus className="h-5 w-5 text-teal-700" aria-hidden="true" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-semibold text-on-surface">Edit Barang</h2>
            <p className="text-sm text-on-surface-variant">
              Perbarui informasi stok dan harga
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            aria-label="Tutup modal edit barang"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-on-surface-variant transition hover:bg-surface-container-low"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        {/* Body scrollable */}
        <div className="flex-1 overflow-y-auto px-6 pb-4 sm:px-8">
          <ProductForm
            mode="edit"
            categories={categories}
            initialData={{
              productCode: product.sku,
              categoryId: product.categoryId,
              name: product.name,
              stock: product.stock,
              purchasePrice: product.purchasePrice,
              sellingPrice: product.sellingPrice,
            }}
            onSubmit={handleSubmit}
            isSubmitting={isSubmitting}
          />
        </div>

        {/* Footer */}
        <footer className="flex flex-col-reverse gap-3 bg-blue-50 px-6 py-4 sm:flex-row sm:justify-end sm:px-8">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
            className="rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-on-surface transition hover:bg-surface-container-low disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="submit"
            form="product-form"
            disabled={isSubmitting}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            {isSubmitting ? "Menyimpan..." : "Simpan Perubahan"}
          </button>
        </footer>
      </div>
    </div>
  );
}
