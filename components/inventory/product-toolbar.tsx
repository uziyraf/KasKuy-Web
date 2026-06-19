"use client";

import { Search, Plus } from "lucide-react";

type Category = { id: string; name: string };

type Props = {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedCategory: string;
  onCategoryChange: (value: string) => void;
  onAddProduct: () => void;
  categories: Category[];
};

export default function ProductToolbar({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  onAddProduct,
  categories,
}: Props) {
  return (
    <div className="flex flex-col gap-3 rounded-xl bg-white p-4 shadow-[0_4px_20px_rgba(100,116,139,0.06)]">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-on-surface-variant"
            aria-hidden="true"
          />
          <input
            type="text"
            aria-label="Cari barang"
            placeholder="Cari item berdasarkan Nama atau ID Barang..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full rounded-xl border border-transparent bg-slate-100 py-2.5 pl-10 pr-4 text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
          />
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <select
            aria-label="Filter kategori"
            value={selectedCategory}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="w-full rounded-xl border border-transparent bg-slate-100 px-4 py-2.5 text-sm text-on-surface focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20 sm:w-auto"
          >
            <option value="all">Semua Kategori</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onAddProduct}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 focus-visible:ring-2 focus-visible:ring-teal-600"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Tambah Barang
          </button>
        </div>
      </div>
    </div>
  );
}
