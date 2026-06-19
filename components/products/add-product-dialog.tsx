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
  categories: Category[];
  existingProducts: InventoryProduct[];
  onSuccess: (product: InventoryProduct) => void;
};

function generateProductCode(
  categoryName: string,
  existingProducts: InventoryProduct[],
): string {
  const prefix = categoryName
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 3);

  const maxSeq = existingProducts.reduce((max, p) => {
    const match = p.sku.match(/(\d+)$/);
    return match ? Math.max(max, parseInt(match[1], 10)) : max;
  }, 0);

  const seq = String(maxSeq + 1).padStart(3, "0");
  return `KSK-${prefix}-${seq}`;
}

export default function AddProductDialog({
  open,
  onOpenChange,
  categories,
  existingProducts,
  onSuccess,
}: Props) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);

  const handleSubmit = async (data: ProductFormData) => {
    setIsSubmitting(true);

    const cat = categories.find((c) => c.id === data.categoryId);
    const code = generatedCode ?? generateProductCode(cat?.name ?? "", existingProducts);

    await new Promise((r) => setTimeout(r, 500));

    const newProduct: InventoryProduct = {
      id: `prod-${Date.now()}`,
      name: data.name,
      sku: code,
      categoryId: data.categoryId,
      categoryName: cat?.name ?? "",
      purchasePrice: data.purchasePrice,
      sellingPrice: data.sellingPrice,
      stock: data.stock,
      minimumStock: Math.max(1, Math.round(data.stock * 0.1)),
      unit: "pcs",
      isActive: true,
      salesLast30Days: 0,
    };

    onSuccess(newProduct);
    setIsSubmitting(false);
    onOpenChange(false);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-[1px] p-4">
      <div className="flex w-[calc(100%-2rem)] max-w-2xl max-h-[90vh] flex-col overflow-hidden rounded-3xl bg-white shadow-popover">
        {/* Header */}
        <header className="flex items-start gap-3 px-6 pt-6 pb-4 sm:px-8 sm:pt-8">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-400/20">
            <PackagePlus className="h-5 w-5 text-teal-700" aria-hidden="true" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-semibold text-on-surface">Tambah Barang</h2>
            <p className="text-sm text-on-surface-variant">
              Tambahkan item baru ke inventaris toko Anda
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            aria-label="Tutup modal tambah barang"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-on-surface-variant transition hover:bg-surface-container-low"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        {/* Body scrollable */}
        <div className="flex-1 overflow-y-auto px-6 pb-4 sm:px-8">
          <ProductForm
            mode="create"
            categories={categories}
            onSubmit={handleSubmit}
            isSubmitting={isSubmitting}
            generatedCode={generatedCode}
            onCategoryChange={(catId) => {
              const cat = categories.find((c) => c.id === catId);
              if (cat) {
                setGeneratedCode(generateProductCode(cat.name, existingProducts));
              } else {
                setGeneratedCode(null);
              }
            }}
          />
        </div>

        {/* Footer */}
        <footer className="flex flex-col-reverse gap-3 bg-blue-50/50 px-6 py-4 sm:flex-row sm:justify-end sm:px-8">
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
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-400 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            {isSubmitting ? "Menyimpan..." : "Simpan Barang"}
          </button>
        </footer>
      </div>
    </div>
  );
}
