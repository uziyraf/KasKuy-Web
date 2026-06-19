"use client";

import { useState, useMemo, useCallback } from "react";
import { Package, ChevronRight, Eye } from "lucide-react";
import { dummyProducts } from "@/lib/data/inventory";
import ProductToolbar from "@/components/inventory/product-toolbar";
import ProductTable from "@/components/inventory/product-table";
import StockAutomationCard from "@/components/inventory/stock-automation-card";
import PriceOptimizationCard from "@/components/inventory/price-optimization-card";
import AddProductDialog from "@/components/products/add-product-dialog";
import EditProductDialog from "@/components/products/edit-product-dialog";
import DeleteConfirmDialog from "@/components/products/delete-confirm-dialog";
import ProductDetailDialog from "@/components/products/product-detail-dialog";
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

function hasTransactionHistory(product: InventoryProduct): boolean {
  return product.salesLast30Days > 0 || product.stock > 0;
}

export default function ManajemenTokoPage() {
  const [products, setProducts] = useState<InventoryProduct[]>(
    () => dummyProducts.filter((p) => p.isActive),
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryId, setCategoryId] = useState("all");
  const [page, setPage] = useState(1);

  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editingProduct, setEditingProduct] = useState<InventoryProduct | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<InventoryProduct | null>(null);
  const [viewingProduct, setViewingProduct] = useState<InventoryProduct | null>(null);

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

    if (categoryId !== "all") {
      result = result.filter((p) => p.categoryId === categoryId);
    }

    return result;
  }, [products, searchQuery, categoryId]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const handleSearchChange = useCallback((value: string) => {
    setSearchQuery(value);
    setPage(1);
  }, []);

  const handleCategoryChange = useCallback((value: string) => {
    setCategoryId(value);
    setPage(1);
  }, []);

  const handleAddProduct = useCallback(() => setShowAddDialog(true), []);
  const handleView = useCallback((product: InventoryProduct) => setViewingProduct(product), []);
  const handleEdit = useCallback((product: InventoryProduct) => setEditingProduct(product), []);
  const handleDelete = useCallback((product: InventoryProduct) => setDeletingProduct(product), []);

  const handleProductCreated = useCallback((product: InventoryProduct) => {
    setProducts((prev) => [...prev, product]);
  }, []);

  const handleProductUpdated = useCallback((updated: InventoryProduct) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === updated.id ? updated : p)),
    );
  }, []);

  const handleProductDeleted = useCallback(
    (product: InventoryProduct, action: "delete" | "deactivate") => {
      setProducts((prev) => {
        if (action === "delete") {
          return prev.filter((p) => p.id !== product.id);
        }
        return prev.map((p) =>
          p.id === product.id ? { ...p, isActive: false } : p,
        );
      });
    },
    [],
  );

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
      <div className="mx-auto w-full max-w-7xl space-y-6">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-sm text-on-surface-variant"
        >
          <a href="/dashboard" className="transition hover:text-on-surface">
            Beranda
          </a>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="font-medium text-teal-700" aria-current="page">
            Manajemen Toko
          </span>
        </nav>

        {/* Page Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-100">
              <Package className="h-5 w-5 text-teal-700" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-[32px] font-semibold leading-tight text-on-surface">
                Manajemen Toko
              </h1>
              <p className="mt-0.5 text-sm text-on-surface-variant">
                Kelola barang, stok, harga, dan kategori produk
              </p>
            </div>
          </div>
          <a
            href="/manajemen-toko/aset-barang"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-100 px-5 py-2.5 text-sm font-medium text-slate-900 transition hover:bg-blue-200 focus-visible:ring-2 focus-visible:ring-teal-600"
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
            Lihat Nilai Aset Barang
          </a>
        </div>

        {/* Toolbar */}
        <ProductToolbar
          searchQuery={searchQuery}
          onSearchChange={handleSearchChange}
          selectedCategory={categoryId}
          onCategoryChange={handleCategoryChange}
          onAddProduct={handleAddProduct}
          categories={categories}
        />

        {/* Product Table */}
        {paginated.length === 0 ? (
          <section className="overflow-hidden rounded-2xl bg-white p-12 shadow-[0_4px_20px_rgba(100,116,139,0.06)]">
            <div className="flex flex-col items-center text-center">
              <Package className="h-12 w-12 text-on-surface-variant/30" aria-hidden="true" />
              <p className="mt-4 text-base font-medium text-on-surface">
                {searchQuery || categoryId !== "all"
                  ? "Barang tidak ditemukan."
                  : "Belum ada barang."}
              </p>
              <p className="mt-1 max-w-sm text-sm text-on-surface-variant">
                {searchQuery || categoryId !== "all"
                  ? "Coba gunakan nama, ID barang, atau kategori yang berbeda."
                  : "Tambahkan barang pertama untuk mulai mengelola stok dan transaksi penjualan."}
              </p>
              {(searchQuery || categoryId !== "all") && (
                <button
                  type="button"
                  onClick={() => { setSearchQuery(""); setCategoryId("all"); setPage(1); }}
                  className="mt-4 rounded-xl bg-surface-container-low px-5 py-2 text-sm font-medium text-on-surface transition hover:bg-surface-container"
                >
                  Reset Filter
                </button>
              )}
              {!searchQuery && categoryId === "all" && (
                <button
                  type="button"
                  onClick={handleAddProduct}
                  className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800"
                >
                  Tambah Barang
                </button>
              )}
            </div>
          </section>
        ) : (
          <ProductTable
            products={paginated}
            page={safePage}
            pageSize={PAGE_SIZE}
            totalItems={filtered.length}
            onPageChange={setPage}
            onView={handleView}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        )}

        {/* Insight Cards */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <StockAutomationCard products={products} />
          <PriceOptimizationCard products={products} />
        </div>
      </div>

      {/* Dialogs */}
      <AddProductDialog
        open={showAddDialog}
        onOpenChange={setShowAddDialog}
        categories={categories}
        existingProducts={products}
        onSuccess={handleProductCreated}
      />

      {editingProduct && (
        <EditProductDialog
          open={!!editingProduct}
          onOpenChange={(open) => { if (!open) setEditingProduct(null); }}
          product={editingProduct}
          categories={categories}
          onSuccess={handleProductUpdated}
        />
      )}

      {deletingProduct && (
        <DeleteConfirmDialog
          open={!!deletingProduct}
          onOpenChange={(open) => { if (!open) setDeletingProduct(null); }}
          product={deletingProduct}
          hasTransactionHistory={hasTransactionHistory(deletingProduct)}
          onConfirm={handleProductDeleted}
        />
      )}

      {viewingProduct && (
        <ProductDetailDialog
          open={!!viewingProduct}
          onOpenChange={(open) => { if (!open) setViewingProduct(null); }}
          product={viewingProduct}
        />
      )}
    </div>
  );
}
