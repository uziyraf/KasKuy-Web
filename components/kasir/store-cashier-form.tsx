"use client";

import { useState, useEffect, useCallback, useRef, type FormEvent } from "react";
import {
  ShoppingBasket,
  X,
  Search,
  Minus,
  Plus,
  Trash2,
  CheckCircle2,
  Package,
  PackageOpen,
  AlertTriangle,
} from "lucide-react";
import { formatCurrency } from "@/lib/formatters/currency";

type StoreCashierFormProps = {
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

type Product = {
  id: number;
  name: string;
  category: string;
  price: number;
  sku: string;
  stock: number;
};

type CartItem = {
  id: number;
  name: string;
  price: number;
  sku: string;
  stock: number;
  quantity: number;
};

const PRODUCTS: Product[] = [
  { id: 1, name: "Indomie Goreng", category: "Makanan", price: 3500, sku: "IND-001", stock: 120 },
  { id: 2, name: "Indomie Rebus", category: "Makanan", price: 3500, sku: "IND-002", stock: 95 },
  { id: 3, name: "Minyak Goreng 1L", category: "Sembako", price: 18000, sku: "MIN-001", stock: 30 },
  { id: 4, name: "Beras Ramos 5kg", category: "Sembako", price: 72000, sku: "BER-001", stock: 15 },
  { id: 5, name: "Gula Pasir 1kg", category: "Sembako", price: 16000, sku: "GUL-001", stock: 40 },
  { id: 6, name: "Kopi Kapal Api", category: "Minuman", price: 12000, sku: "KOP-001", stock: 60 },
  { id: 7, name: "Teh Botol Sosro", category: "Minuman", price: 6500, sku: "TEH-001", stock: 80 },
  { id: 8, name: "Sabun Lifebuoy", category: "Rumah Tangga", price: 4500, sku: "SAB-001", stock: 50 },
  { id: 9, name: "Shampo Clear", category: "Rumah Tangga", price: 12000, sku: "SHA-001", stock: 35 },
  { id: 10, name: "Aqua 600ml", category: "Minuman", price: 3000, sku: "AQU-001", stock: 200 },
  { id: 11, name: "Mie Sedaap Goreng", category: "Makanan", price: 3200, sku: "MIE-001", stock: 85 },
  { id: 12, name: "Telur 1kg", category: "Sembako", price: 28000, sku: "TEL-001", stock: 25 },
];

const CATEGORIES = [
  "Semua",
  ...Array.from(new Set(PRODUCTS.map((p) => p.category))),
];

export default function StoreCashierForm({ onClose, onSuccess }: StoreCashierFormProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successData, setSuccessData] = useState<{
    items: CartItem[];
    total: number;
  } | null>(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSubmitting) {
        if (cart.length > 0) {
          setShowConfirmDialog(true);
        } else {
          onClose();
        }
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose, isSubmitting, cart.length]);

  useEffect(() => {
    searchInputRef.current?.focus();
  }, []);

  const handleBackdropClick = useCallback(
    (e: React.MouseEvent) => {
      if (e.target === e.currentTarget && !isSubmitting) {
        if (cart.length > 0) {
          setShowConfirmDialog(true);
        } else {
          onClose();
        }
      }
    },
    [onClose, isSubmitting, cart.length],
  );

  const filteredProducts = PRODUCTS.filter((p) => {
    const matchCategory =
      selectedCategory === "Semua" || p.category === selectedCategory;
    const query = searchQuery.toLowerCase();
    const matchSearch =
      !query ||
      p.name.toLowerCase().includes(query) ||
      p.sku.toLowerCase().includes(query);
    return matchCategory && matchSearch;
  });

  const cartTotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const cartItemCount = cart.reduce(
    (sum, item) => sum + item.quantity,
    0,
  );

  const getQuantityInCart = useCallback(
    (productId: number) => {
      const item = cart.find((ci) => ci.id === productId);
      return item ? item.quantity : 0;
    },
    [cart],
  );

  const handleProductSelect = useCallback((product: Product) => {
    setSelectedProduct(product);
    setQuantity(1);
  }, []);

  const handleQuantityChange = useCallback(
    (delta: number) => {
      setQuantity((prev) => Math.max(1, prev + delta));
    },
    [],
  );

  const maxAddableQty = selectedProduct
    ? Math.max(0, selectedProduct.stock - getQuantityInCart(selectedProduct.id))
    : 0;

  const handleAddToCart = useCallback(() => {
    if (!selectedProduct || maxAddableQty <= 0) return;

    const addQty = Math.min(quantity, maxAddableQty);
    if (addQty <= 0) return;

    setCart((prev) => {
      const existing = prev.find((item) => item.id === selectedProduct.id);
      if (existing) {
        return prev.map((item) =>
          item.id === selectedProduct.id
            ? { ...item, quantity: item.quantity + addQty }
            : item,
        );
      }
      return [
        ...prev,
        {
          id: selectedProduct.id,
          name: selectedProduct.name,
          price: selectedProduct.price,
          sku: selectedProduct.sku,
          stock: selectedProduct.stock,
          quantity: addQty,
        },
      ];
    });
    setSelectedProduct(null);
    setQuantity(1);
    searchInputRef.current?.focus();
  }, [selectedProduct, quantity, maxAddableQty]);

  const handleCartQuantityChange = useCallback(
    (productId: number, delta: number) => {
      setCart((prev) =>
        prev.map((item) => {
          if (item.id !== productId) return item;
          const newQty = item.quantity + delta;
          const clampedQty = Math.max(1, Math.min(newQty, item.stock));
          return { ...item, quantity: clampedQty };
        }),
      );
    },
    [],
  );

  const handleRemoveFromCart = useCallback((productId: number) => {
    setCart((prev) => prev.filter((item) => item.id !== productId));
  }, []);

  const handleSubmit = useCallback(
    async (e: FormEvent) => {
      e.preventDefault();
      if (cart.length === 0) return;

      // TODO: Validasi stok real-time sebelum submit
      // TODO: Panggil RPC create_sale_transaction()
      setIsSubmitting(true);

      await new Promise((resolve) => setTimeout(resolve, 1200));

      const successPayload = {
        items: cart,
        total: cartTotal,
      };

      if (onSuccess) {
        onSuccess({
          serviceType: "Toko Barang",
          customer: "Pelanggan Umum",
          paymentMethod: "Tunai",
          sourceFund: "Kas Utama",
          serviceDetail: `${cart.length} produk • ${cartItemCount} item terjual`,
          totalPayment: formatCurrency(cartTotal),
        });
        setCart([]);
        setSelectedProduct(null);
        setQuantity(1);
        setSearchQuery("");
        setSelectedCategory("Semua");
      } else {
        setSuccessData(successPayload);
        setShowSuccess(true);
      }
      setIsSubmitting(false);
    },
    [cart, cartItemCount, cartTotal, onSuccess],
  );

  const resetForm = useCallback(() => {
    setCart([]);
    setSelectedProduct(null);
    setQuantity(1);
    setSearchQuery("");
    setSelectedCategory("Semua");
    setShowSuccess(false);
    setSuccessData(null);
    searchInputRef.current?.focus();
  }, []);

  const handleClose = useCallback(() => {
    if (cart.length > 0 && !isSubmitting) {
      setShowConfirmDialog(true);
    } else {
      onClose();
    }
  }, [cart.length, isSubmitting, onClose]);

  const handleConfirmClose = useCallback(() => {
    setShowConfirmDialog(false);
    onClose();
  }, [onClose]);

  const handleCancelClose = useCallback(() => {
    setShowConfirmDialog(false);
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-[1px] p-4"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-label="Kasir Toko Barang"
    >
      <div className="relative flex w-full max-w-[512px] max-h-[90vh] flex-col overflow-y-auto rounded-[2rem] bg-surface-container-lowest shadow-popover">
        {showSuccess && successData ? (
          <div className="flex flex-col items-center px-8 py-10">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-tertiary-container/30">
              <CheckCircle2 className="h-8 w-8 text-tertiary" />
            </div>
            <h2 className="mt-4 text-xl font-semibold text-on-surface">
              Transaksi Berhasil
            </h2>
            <p className="mt-1 text-sm text-on-surface-variant text-center">
              {successData.items.length} produk —{" "}
              {successData.items.reduce((s, i) => s + i.quantity, 0)} item
              terjual
            </p>

            <div className="mt-6 w-full space-y-3 rounded-2xl bg-surface-container-low p-5">
              {successData.items.map((item, index) => (
                <div key={item.id}>
                  <div className="flex items-center justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-on-surface truncate">
                        {item.name}
                      </p>
                      <p className="text-xs text-on-surface-variant">
                        {item.quantity} &times;{" "}
                        {formatCurrency(item.price)}
                      </p>
                    </div>
                    <span className="shrink-0 text-sm font-medium text-on-surface tabular-nums">
                      {formatCurrency(item.price * item.quantity)}
                    </span>
                  </div>
                  {index < successData.items.length - 1 && (
                    <div className="mt-3 border-t border-outline-variant/20" />
                  )}
                </div>
              ))}
              <div className="border-t border-outline-variant/20 pt-3">
                <div className="flex justify-between">
                  <span className="text-base font-semibold text-on-surface">
                    Total
                  </span>
                  <span className="text-base font-bold text-primary">
                    {formatCurrency(successData.total)}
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
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-container/20">
                <ShoppingBasket className="h-5 w-5 text-primary" aria-hidden="true" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-semibold text-on-surface">
                  Kasir Toko Barang
                </h2>
                <p className="text-sm text-on-surface-variant">
                  Input transaksi penjualan baru
                </p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Tutup"
                className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-surface-container-low focus-visible:ring-2 focus-visible:ring-primary"
              >
                <X className="h-5 w-5 text-on-surface-variant" aria-hidden="true" />
              </button>
            </div>

            <div className="border-t border-outline-variant/20" />

            <form onSubmit={handleSubmit} className="space-y-5 px-5 py-5 sm:px-8 sm:py-6">
              {cart.length === 0 ? (
                <div className="flex items-center gap-3 rounded-2xl bg-surface-container-low p-4">
                  <PackageOpen className="h-5 w-5 text-on-surface-variant/40" aria-hidden="true" />
                  <p className="text-sm text-on-surface-variant">
                    Belum ada barang dalam keranjang
                  </p>
                </div>
              ) : (
                <div className="space-y-3 rounded-2xl bg-green-400/10 p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-on-surface">
                      Keranjang ({cartItemCount})
                    </h3>
                  </div>
                  <div className="space-y-2">
                    {cart.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-2 rounded-xl bg-white/60 px-3 py-2"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-medium text-on-surface truncate">
                            {item.name}
                          </p>
                          <p className="text-[11px] text-on-surface-variant">
                            {item.sku}
                          </p>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleCartQuantityChange(item.id, -1)}
                            disabled={item.quantity <= 1}
                            className="flex h-6 w-6 items-center justify-center rounded-full bg-white transition hover:bg-surface-container-low focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-40"
                            aria-label="Kurangi jumlah"
                          >
                            <Minus className="h-3 w-3 text-on-surface-variant" aria-hidden="true" />
                          </button>
                          <span className="w-6 text-center text-xs font-semibold text-on-surface tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCartQuantityChange(item.id, 1)}
                            disabled={item.quantity >= item.stock}
                            className="flex h-6 w-6 items-center justify-center rounded-full bg-white transition hover:bg-surface-container-low focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-40"
                            aria-label="Tambah jumlah"
                          >
                            <Plus className="h-3 w-3 text-on-surface-variant" aria-hidden="true" />
                          </button>
                        </div>
                        <span className="min-w-[70px] text-right text-xs font-medium text-on-surface tabular-nums">
                          {formatCurrency(item.price * item.quantity)}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveFromCart(item.id)}
                          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition hover:bg-error-container/30 focus-visible:ring-2 focus-visible:ring-error"
                          aria-label={`Hapus ${item.name}`}
                        >
                          <Trash2 className="h-3 w-3 text-error" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center justify-between border-t border-green-400/20 pt-2 text-xs">
                    <span className="text-on-surface-variant">
                      Total Barang:{" "}
                      <span className="font-semibold text-on-surface">{cartItemCount}</span>
                    </span>
                    <span className="text-sm font-bold text-primary tabular-nums">
                      {formatCurrency(cartTotal)}
                    </span>
                  </div>
                </div>
              )}

              {selectedProduct ? (
                <div className="rounded-2xl bg-surface-container-low p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-on-surface">
                        {selectedProduct.name}
                      </p>
                      <p className="text-xs text-on-surface-variant">
                        SKU: {selectedProduct.sku} — Stok: {selectedProduct.stock}
                      </p>
                      <p className="mt-1 text-sm font-medium text-primary">
                        {formatCurrency(selectedProduct.price)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleQuantityChange(-1)}
                        disabled={quantity <= 1}
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-surface-container-lowest transition hover:bg-surface-container focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-40"
                        aria-label="Kurangi jumlah"
                      >
                        <Minus className="h-4 w-4 text-on-surface-variant" aria-hidden="true" />
                      </button>
                      <span className="w-8 text-center text-sm font-semibold text-on-surface tabular-nums">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleQuantityChange(1)}
                        disabled={quantity >= maxAddableQty}
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-surface-container-lowest transition hover:bg-surface-container focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-40"
                        aria-label="Tambah jumlah"
                      >
                        <Plus className="h-4 w-4 text-on-surface-variant" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {maxAddableQty <= 0 && (
                    <p className="mt-2 text-xs text-error">
                      Stok tidak mencukupi untuk menambah item ini
                    </p>
                  )}

                  <div className="mt-4 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedProduct(null)}
                      className="text-xs font-medium text-primary hover:underline focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      &larr; Pilih barang lain
                    </button>
                    <div className="flex-1" />
                    <button
                      type="button"
                      onClick={handleAddToCart}
                      disabled={maxAddableQty <= 0}
                      className="rounded-2xl bg-primary px-5 py-2 text-xs font-semibold text-on-primary shadow-sm transition hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Masukkan Keranjang
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap gap-2">
                    {CATEGORIES.map((cat) => {
                      const isActive = selectedCategory === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setSelectedCategory(cat)}
                          className={`rounded-full px-4 py-1.5 text-xs font-medium transition focus-visible:ring-2 focus-visible:ring-primary ${isActive
                              ? "bg-primary text-on-primary shadow-sm"
                              : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container"
                            }`}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>

                  <div className="relative">
                    <Search
                      className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-on-surface-variant"
                      aria-hidden="true"
                    />
                    <label htmlFor="product-search" className="sr-only">
                      Cari barang
                    </label>
                    <input
                      id="product-search"
                      ref={searchInputRef}
                      type="text"
                      placeholder="Cari nama atau kode barang..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full rounded-2xl bg-surface-container-low py-3 pl-10 pr-4 text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>

                  <div className="max-h-56 space-y-1 overflow-y-auto">
                    {filteredProducts.length === 0 ? (
                      <p className="py-6 text-center text-sm text-on-surface-variant">
                        Barang tidak ditemukan
                      </p>
                    ) : (
                      filteredProducts.map((product) => (
                        <button
                          key={product.id}
                          type="button"
                          onClick={() => handleProductSelect(product)}
                          className="flex w-full items-center gap-4 rounded-2xl px-4 py-3 text-left transition hover:bg-surface-container-low focus-visible:ring-2 focus-visible:ring-primary"
                        >
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-container-low">
                            <Package className="h-5 w-5 text-on-surface-variant" aria-hidden="true" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-on-surface truncate">
                              {product.name}
                            </p>
                            <p className="text-xs text-on-surface-variant">
                              {product.sku} — Stok: {product.stock}
                            </p>
                          </div>
                          <span className="shrink-0 text-sm font-semibold text-primary">
                            {formatCurrency(product.price)}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                </>
              )}

              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={handleClose}
                  className="rounded-2xl px-6 py-3 text-sm font-medium text-primary transition hover:bg-surface-container-low focus-visible:ring-2 focus-visible:ring-primary"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || cart.length === 0}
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

        {showConfirmDialog && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/20 rounded-[2rem]">
            <div className="mx-4 w-full max-w-[300px] rounded-2xl bg-surface-container-lowest p-6 shadow-popover">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-error-container/30">
                  <AlertTriangle className="h-5 w-5 text-error" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-base font-semibold text-on-surface">
                    Batalkan transaksi?
                  </h3>
                  <p className="mt-1 text-sm text-on-surface-variant">
                    {cartItemCount} barang di keranjang akan dihapus.
                  </p>
                </div>
              </div>
              <div className="mt-5 flex gap-3">
                <button
                  type="button"
                  onClick={handleCancelClose}
                  className="flex-1 rounded-2xl bg-surface-container-low py-2.5 text-sm font-medium text-on-surface transition hover:bg-surface-container focus-visible:ring-2 focus-visible:ring-primary"
                >
                  Lanjutkan Transaksi
                </button>
                <button
                  type="button"
                  onClick={handleConfirmClose}
                  className="flex-1 rounded-2xl bg-error py-2.5 text-sm font-semibold text-on-error transition hover:bg-error/90 focus-visible:ring-2 focus-visible:ring-error"
                >
                  Ya, Batalkan
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
