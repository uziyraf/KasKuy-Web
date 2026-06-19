"use client";

import { useState, useRef, useEffect } from "react";
import { Search, SlidersHorizontal, ArrowUpDown } from "lucide-react";

export type StockFilter = "all" | "safe" | "low" | "out";
export type InventorySort =
  | "name_asc"
  | "name_desc"
  | "stock_desc"
  | "stock_asc"
  | "purchase_price_desc"
  | "purchase_price_asc"
  | "valuation_desc"
  | "valuation_asc"
  | "newest";

type Props = {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedCategory: string | null;
  onCategoryChange: (value: string | null) => void;
  stockFilter: StockFilter;
  onStockFilterChange: (value: StockFilter) => void;
  sort: InventorySort;
  onSortChange: (value: InventorySort) => void;
  onReset: () => void;
  activeFilterCount: number;
  categories: { id: string; name: string }[];
};

export default function InventoryFilters({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  stockFilter,
  onStockFilterChange,
  sort,
  onSortChange,
  onReset,
  activeFilterCount,
  categories,
}: Props) {
  const [showFilter, setShowFilter] = useState(false);
  const [showSort, setShowSort] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);
  const sortRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (filterRef.current && !filterRef.current.contains(e.target as Node))
        setShowFilter(false);
      if (sortRef.current && !sortRef.current.contains(e.target as Node))
        setShowSort(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const sortOptions: { label: string; value: InventorySort }[] = [
    { label: "Nama A–Z", value: "name_asc" },
    { label: "Nama Z–A", value: "name_desc" },
    { label: "Stok terbanyak", value: "stock_desc" },
    { label: "Stok paling sedikit", value: "stock_asc" },
    { label: "Harga beli tertinggi", value: "purchase_price_desc" },
    { label: "Harga beli terendah", value: "purchase_price_asc" },
    { label: "Valuasi tertinggi", value: "valuation_desc" },
    { label: "Valuasi terendah", value: "valuation_asc" },
  ];

  const stockLabels: Record<StockFilter, string> = {
    all: "Semua",
    safe: "Stok Aman",
    low: "Stok Rendah",
    out: "Stok Habis",
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="relative flex-1 min-w-[200px]">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-on-surface-variant"
          aria-hidden="true"
        />
        <input
          type="text"
          aria-label="Cari barang"
          placeholder="Cari nama atau kode barang..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full rounded-xl border border-transparent bg-blue-50 py-2.5 pl-10 pr-4 text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
        />
      </div>

      <div className="relative" ref={filterRef}>
        <button
          type="button"
          onClick={() => { setShowFilter(!showFilter); setShowSort(false); }}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-100 px-4 py-2.5 text-sm font-medium text-slate-900 transition hover:bg-blue-200 focus-visible:ring-2 focus-visible:ring-teal-600"
        >
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          Filter
          {activeFilterCount > 0 && (
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-teal-700 px-1.5 text-[11px] font-bold text-white">
              {activeFilterCount}
            </span>
          )}
        </button>
        {showFilter && (
          <div className="absolute right-0 z-20 mt-2 w-64 rounded-2xl bg-white p-4 shadow-popover">
            <div className="space-y-4">
              <div>
                <p className="mb-2 text-xs font-semibold text-on-surface-variant uppercase tracking-wide">
                  Kategori
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => onCategoryChange(null)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                      selectedCategory === null
                        ? "bg-teal-700 text-white"
                        : "bg-surface-container-low text-on-surface hover:bg-surface-container"
                    }`}
                  >
                    Semua
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => onCategoryChange(cat.id)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                        selectedCategory === cat.id
                          ? "bg-teal-700 text-white"
                          : "bg-surface-container-low text-on-surface hover:bg-surface-container"
                      }`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold text-on-surface-variant uppercase tracking-wide">
                  Status Stok
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {(Object.entries(stockLabels) as [StockFilter, string][]).map(
                    ([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => onStockFilterChange(key)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                          stockFilter === key
                            ? "bg-teal-700 text-white"
                            : "bg-surface-container-low text-on-surface hover:bg-surface-container"
                        }`}
                      >
                        {label}
                      </button>
                    ),
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={onReset}
                className="w-full rounded-xl bg-surface-container-low py-2 text-sm font-medium text-on-surface transition hover:bg-surface-container"
              >
                Reset Filter
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="relative" ref={sortRef}>
        <button
          type="button"
          onClick={() => { setShowSort(!showSort); setShowFilter(false); }}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-100 px-4 py-2.5 text-sm font-medium text-slate-900 transition hover:bg-blue-200 focus-visible:ring-2 focus-visible:ring-teal-600"
        >
          <ArrowUpDown className="h-4 w-4" aria-hidden="true" />
          Urutkan
        </button>
        {showSort && (
          <div className="absolute right-0 z-20 mt-2 w-56 rounded-2xl bg-white py-1 shadow-popover">
            {sortOptions.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => { onSortChange(opt.value); setShowSort(false); }}
                className={`flex w-full px-4 py-2 text-left text-sm transition ${
                  sort === opt.value
                    ? "bg-teal-50 font-semibold text-teal-700"
                    : "text-on-surface hover:bg-surface-container-low"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
