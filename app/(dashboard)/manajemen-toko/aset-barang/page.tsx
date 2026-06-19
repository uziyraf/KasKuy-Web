"use client";

import { useState, useMemo } from "react";
import { PackageSearch, ChevronRight, Download } from "lucide-react";
import { dummyProducts, previousMonthAssetValue } from "@/lib/data/inventory";
import AssetSummaryCard from "@/components/inventory/asset-summary-card";
import InventoryFilters from "@/components/inventory/inventory-filters";
import InventoryAssetTable, {
  getStockStatus,
} from "@/components/inventory/inventory-asset-table";
import CategoryAssetSummary from "@/components/inventory/category-asset-summary";
import SlowMovingInsight from "@/components/inventory/slow-moving-insight";
import type { StockFilter, InventorySort } from "@/components/inventory/inventory-filters";
import type { InventoryProduct } from "@/lib/data/inventory";

const PAGE_SIZE = 10;

function getUniqueCategories(products: InventoryProduct[]) {
  const map = new Map<string, string>();
  for (const p of products) {
    if (p.isActive && !map.has(p.categoryId)) {
      map.set(p.categoryId, p.categoryName);
    }
  }
  return Array.from(map, ([id, name]) => ({ id, name }));
}

export default function AsetBarangPage() {
  const products = useMemo(() => dummyProducts.filter((p) => p.isActive), []);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [stockFilter, setStockFilter] = useState<StockFilter>("all");
  const [sort, setSort] = useState<InventorySort>("newest");
  const [page, setPage] = useState(1);
  const [downloading, setDownloading] = useState(false);

  const categories = useMemo(() => getUniqueCategories(products), [products]);

  const filtered = useMemo(() => {
    let result = [...products];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q),
      );
    }

    if (selectedCategory) {
      result = result.filter((p) => p.categoryId === selectedCategory);
    }

    if (stockFilter !== "all") {
      result = result.filter((p) => {
        const status = getStockStatus(p.stock, p.minimumStock);
        return status === stockFilter;
      });
    }

    result.sort((a, b) => {
      const aVal = a.purchasePrice * a.stock;
      const bVal = b.purchasePrice * b.stock;
      switch (sort) {
        case "name_asc": return a.name.localeCompare(b.name);
        case "name_desc": return b.name.localeCompare(a.name);
        case "stock_desc": return b.stock - a.stock;
        case "stock_asc": return a.stock - b.stock;
        case "purchase_price_desc": return b.purchasePrice - a.purchasePrice;
        case "purchase_price_asc": return a.purchasePrice - b.purchasePrice;
        case "valuation_desc": return bVal - aVal;
        case "valuation_asc": return aVal - bVal;
        default: return 0;
      }
    });

    return result;
  }, [products, searchQuery, selectedCategory, stockFilter, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const totalAssetValue = useMemo(
    () => products.reduce((s, p) => s + p.purchasePrice * p.stock, 0),
    [products],
  );

  const activeFilterCount =
    (selectedCategory ? 1 : 0) + (stockFilter !== "all" ? 1 : 0);

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedCategory(null);
    setStockFilter("all");
    setPage(1);
  };

  const handleDownload = () => {
    setDownloading(true);
    setTimeout(() => {
      setDownloading(false);
      alert("Fitur unduh laporan akan tersedia pada pembaruan berikutnya.");
    }, 1200);
  };

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
      <div className="mx-auto w-full max-w-7xl space-y-8">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-on-surface-variant">
          <a href="/dashboard" className="transition hover:text-on-surface">Beranda</a>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <a href="/manajemen-toko" className="transition hover:text-on-surface">Manajemen Toko</a>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="font-medium text-teal-700" aria-current="page">
            Detail Aset Barang
          </span>
        </nav>

        {/* Page Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-100">
              <PackageSearch className="h-5 w-5 text-teal-700" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-[32px] font-semibold leading-tight text-on-surface">
                Detail Aset Barang
              </h1>
              <p className="mt-0.5 text-sm text-on-surface-variant">
                Nilai aset fisik barang berdasarkan harga beli dan stok saat ini
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleDownload}
            disabled={downloading}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-100 px-5 py-2.5 text-sm font-medium text-slate-900 transition hover:bg-blue-200 focus-visible:ring-2 focus-visible:ring-teal-600 disabled:opacity-60"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            {downloading ? "Menyiapkan laporan..." : "Unduh Laporan"}
          </button>
        </div>

        {/* Summary */}
        <AssetSummaryCard
          totalAssetValue={totalAssetValue}
          previousAssetValue={previousMonthAssetValue}
          productCount={products.length}
          onAddProduct={() => {
            alert("Fitur tambah barang akan tersedia pada pembaruan berikutnya.");
          }}
        />

        {/* Inventory Section */}
        <section className="overflow-hidden rounded-2xl bg-white shadow-[0_4px_20px_rgba(100,116,139,0.06)]">
          <div className="p-5 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-lg font-semibold text-on-surface">
                Daftar Inventaris
              </h2>
              {filtered.length > 0 && (
                <p className="text-sm text-on-surface-variant tabular-nums">
                  Menampilkan{" "}
                  {Math.min((safePage - 1) * PAGE_SIZE + 1, filtered.length)}
                  –{Math.min(safePage * PAGE_SIZE, filtered.length)} dari{" "}
                  {filtered.length} barang
                </p>
              )}
            </div>

            <div className="mt-4">
              <InventoryFilters
                searchQuery={searchQuery}
                onSearchChange={(v) => { setSearchQuery(v); setPage(1); }}
                selectedCategory={selectedCategory}
                onCategoryChange={(v) => { setSelectedCategory(v); setPage(1); }}
                stockFilter={stockFilter}
                onStockFilterChange={(v) => { setStockFilter(v); setPage(1); }}
                sort={sort}
                onSortChange={(v) => { setSort(v); setPage(1); }}
                onReset={handleResetFilters}
                activeFilterCount={activeFilterCount}
                categories={categories}
              />
            </div>
          </div>

          <div className="px-5 pb-5 sm:px-6 sm:pb-6">
            {paginated.length === 0 ? (
              <div className="flex flex-col items-center py-16 text-center">
                <PackageSearch className="h-12 w-12 text-on-surface-variant/30" aria-hidden="true" />
                <p className="mt-4 text-base font-medium text-on-surface">
                  {searchQuery || selectedCategory || stockFilter !== "all"
                    ? "Tidak ada barang yang sesuai dengan filter."
                    : "Belum ada barang di inventaris."}
                </p>
                <p className="mt-1 max-w-sm text-sm text-on-surface-variant">
                  {searchQuery || selectedCategory || stockFilter !== "all"
                    ? "Coba gunakan kata kunci lain atau reset filter."
                    : "Tambahkan produk pertama untuk mulai mencatat stok dan nilai aset barang."}
                </p>
                {(searchQuery || selectedCategory || stockFilter !== "all") && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="mt-4 rounded-xl bg-surface-container-low px-5 py-2 text-sm font-medium text-on-surface transition hover:bg-surface-container"
                  >
                    Reset Filter
                  </button>
                )}
              </div>
            ) : (
              <InventoryAssetTable products={paginated} />
            )}
          </div>

          {/* Pagination */}
          {filtered.length > PAGE_SIZE && (
            <div className="border-t border-outline-variant/20 px-5 py-4 sm:px-6">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={safePage <= 1}
                  className="inline-flex items-center gap-1 rounded-xl px-3 py-2 text-sm font-medium text-on-surface transition hover:bg-surface-container-low disabled:pointer-events-none disabled:opacity-40"
                >
                  <ChevronRight className="h-4 w-4 rotate-180" aria-hidden="true" />
                  Previous
                </button>

                <div className="flex items-center gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setPage(num)}
                        aria-current={num === safePage ? "page" : undefined}
                        className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm font-medium transition ${
                          num === safePage
                            ? "bg-teal-700 text-white"
                            : "text-on-surface hover:bg-surface-container-low"
                        }`}
                      >
                        {num}
                      </button>
                    ),
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safePage >= totalPages}
                  className="inline-flex items-center gap-1 rounded-xl px-3 py-2 text-sm font-medium text-on-surface transition hover:bg-surface-container-low disabled:pointer-events-none disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Category Summary + Insight Grid */}
        <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
          <CategoryAssetSummary
            products={products}
            totalAssetValue={totalAssetValue}
          />
          <SlowMovingInsight products={products} />
        </div>
      </div>
    </div>
  );
}
