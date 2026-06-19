export type InventoryProduct = {
  id: string;
  name: string;
  sku: string;
  imageUrl?: string | null;
  categoryId: string;
  categoryName: string;
  purchasePrice: number;
  sellingPrice: number;
  stock: number;
  minimumStock: number;
  unit: string;
  isActive: boolean;
  salesLast30Days: number;
};

export type ActivityEntry = {
  id: string;
  type: "income" | "expense" | "transfer" | "opening_balance" | "adjustment";
  amount: number;
  description: string;
  accountName: string;
  relatedAccountName?: string;
  category: string;
  occurredAt: string;
};

export const dummyProducts: InventoryProduct[] = [
  { id: "p1", name: "Indomie Goreng", sku: "IND-GOR-001", categoryId: "cat1", categoryName: "Makanan", purchasePrice: 2800, sellingPrice: 3500, stock: 120, minimumStock: 20, unit: "pcs", isActive: true, salesLast30Days: 210 },
  { id: "p2", name: "Indomie Rebus", sku: "IND-REB-001", categoryId: "cat1", categoryName: "Makanan", purchasePrice: 2800, sellingPrice: 3500, stock: 95, minimumStock: 20, unit: "pcs", isActive: true, salesLast30Days: 180 },
  { id: "p3", name: "Mie Sedaap Goreng", sku: "MIE-SED-001", categoryId: "cat1", categoryName: "Makanan", purchasePrice: 2600, sellingPrice: 3200, stock: 85, minimumStock: 15, unit: "pcs", isActive: true, salesLast30Days: 145 },
  { id: "p4", name: "Minyak Goreng 1L", sku: "MYK-GOR-001", categoryId: "cat2", categoryName: "Sembako", purchasePrice: 15000, sellingPrice: 18000, stock: 30, minimumStock: 10, unit: "botol", isActive: true, salesLast30Days: 22 },
  { id: "p5", name: "Beras Ramos 5kg", sku: "BR-RAM-005", categoryId: "cat2", categoryName: "Sembako", purchasePrice: 65000, sellingPrice: 72000, stock: 15, minimumStock: 5, unit: "sak", isActive: true, salesLast30Days: 12 },
  { id: "p6", name: "Gula Pasir 1kg", sku: "GUL-PAS-001", categoryId: "cat2", categoryName: "Sembako", purchasePrice: 14000, sellingPrice: 16000, stock: 40, minimumStock: 10, unit: "kg", isActive: true, salesLast30Days: 28 },
  { id: "p7", name: "Telur 1kg", sku: "TLR-001", categoryId: "cat2", categoryName: "Sembako", purchasePrice: 24000, sellingPrice: 28000, stock: 25, minimumStock: 8, unit: "kg", isActive: true, salesLast30Days: 18 },
  { id: "p8", name: "Kopi Kapal Api", sku: "KOP-KPL-001", categoryId: "cat3", categoryName: "Minuman", purchasePrice: 10000, sellingPrice: 12000, stock: 60, minimumStock: 15, unit: "sachet", isActive: true, salesLast30Days: 95 },
  { id: "p9", name: "Teh Botol Sosro", sku: "TEH-SOS-001", categoryId: "cat3", categoryName: "Minuman", purchasePrice: 5200, sellingPrice: 6500, stock: 80, minimumStock: 20, unit: "botol", isActive: true, salesLast30Days: 60 },
  { id: "p10", name: "Aqua 600ml", sku: "AQU-600-001", categoryId: "cat3", categoryName: "Minuman", purchasePrice: 2200, sellingPrice: 3000, stock: 200, minimumStock: 50, unit: "botol", isActive: true, salesLast30Days: 320 },
  { id: "p11", name: "Sabun Lifebuoy", sku: "SBN-LFB-001", categoryId: "cat4", categoryName: "Rumah Tangga", purchasePrice: 3600, sellingPrice: 4500, stock: 50, minimumStock: 10, unit: "pcs", isActive: true, salesLast30Days: 15 },
  { id: "p12", name: "Shampo Clear", sku: "SHP-CLR-001", categoryId: "cat4", categoryName: "Rumah Tangga", purchasePrice: 9500, sellingPrice: 12000, stock: 35, minimumStock: 8, unit: "botol", isActive: true, salesLast30Days: 8 },
  { id: "p13", name: "Pertalite", sku: "BBM-PTL-001", categoryId: "cat5", categoryName: "BBM", purchasePrice: 8500, sellingPrice: 10000, stock: 500, minimumStock: 100, unit: "liter", isActive: true, salesLast30Days: 420 },
  { id: "p14", name: "Pertamax", sku: "BBM-PTM-001", categoryId: "cat5", categoryName: "BBM", purchasePrice: 11200, sellingPrice: 12950, stock: 300, minimumStock: 80, unit: "liter", isActive: true, salesLast30Days: 185 },
  { id: "p15", name: "Beras Ramos 10kg", sku: "BR-RAM-010", categoryId: "cat2", categoryName: "Sembako", purchasePrice: 120000, sellingPrice: 140000, stock: 0, minimumStock: 5, unit: "sak", isActive: true, salesLast30Days: 3 },
];

export const previousMonthAssetValue: number | null = null;

export const dummyRecentActivities: ActivityEntry[] = [
  { id: "act1", type: "income", amount: 154000, description: "Penjualan POS #POS-8821", accountName: "Kas Toko", category: "Penjualan", occurredAt: "2026-06-14T14:20:00Z" },
  { id: "act2", type: "expense", amount: 350000, description: "Pembayaran Listrik", accountName: "Kas Toko", category: "Operasional", occurredAt: "2026-06-14T10:00:00Z" },
  { id: "act3", type: "transfer", amount: 500000, description: "Pindah dana ke rekening bank", accountName: "Kas Toko", relatedAccountName: "Rekening Bank", category: "Transfer", occurredAt: "2026-06-13T16:30:00Z" },
  { id: "act4", type: "income", amount: 200000, description: "Penjualan BBM #FUEL-041", accountName: "Kas Toko", category: "Penjualan", occurredAt: "2026-06-13T14:15:00Z" },
  { id: "act5", type: "opening_balance", amount: 15000000, description: "Saldo awal dompet Bank BCA", accountName: "Rekening Bank", category: "Saldo Pembukaan", occurredAt: "2026-06-12T08:00:00Z" },
  { id: "act6", type: "expense", amount: 85000, description: "Pembelian stok Aqua 600ml 20 dus", accountName: "Kas Toko", category: "Pembelian Stok", occurredAt: "2026-06-12T09:30:00Z" },
  { id: "act7", type: "adjustment", amount: 25000, description: "Penyesuaian saldo kas kecil", accountName: "Kas Toko", category: "Penyesuaian", occurredAt: "2026-06-11T11:00:00Z" },
  { id: "act8", type: "income", amount: 50000, description: "Top Up DANA #TOP-003", accountName: "E-Wallet", category: "Penjualan", occurredAt: "2026-06-11T10:45:00Z" },
];

export const walletVisuals = {
  cash: {
    label: "KAS TUNAI",
    containerClass: "bg-teal-400",
    iconClass: "text-emerald-950",
  },
  bank: {
    label: "REKENING BANK",
    containerClass: "bg-blue-100",
    iconClass: "text-blue-700",
  },
  ewallet: {
    label: "E-WALLET",
    containerClass: "bg-purple-100",
    iconClass: "text-purple-700",
  },
  other: {
    label: "LAINNYA",
    containerClass: "bg-amber-100",
    iconClass: "text-amber-800",
  },
} as const;

export const activityTypeStyles = {
  income: { label: "Pemasukan", className: "bg-green-400/20 text-green-800" },
  expense: { label: "Pengeluaran", className: "bg-rose-100 text-red-700" },
  transfer: { label: "Transfer", className: "bg-blue-100 text-blue-700" },
  opening_balance: { label: "Saldo Awal", className: "bg-amber-100 text-amber-800" },
  adjustment: { label: "Penyesuaian", className: "bg-purple-100 text-purple-700" },
} as const;

export const categoryCount = new Set(
  dummyProducts.filter((p) => p.isActive).map((p) => p.categoryId),
).size;

export const totalStockQuantity = dummyProducts
  .filter((p) => p.isActive)
  .reduce((sum, p) => sum + p.stock, 0);

export const inventoryAssetValue = dummyProducts
  .filter((p) => p.isActive)
  .reduce((sum, p) => sum + p.purchasePrice * p.stock, 0);

export function getStockHealth(products: InventoryProduct[]) {
  const active = products.filter((p) => p.isActive);
  const total = active.length;
  const outOfStock = active.filter((p) => p.stock <= 0).length;
  const lowStock = active.filter((p) => p.stock > 0 && p.stock <= p.minimumStock).length;
  const normal = total - outOfStock - lowStock;
  return {
    total,
    normal,
    lowStock,
    outOfStock,
    normalPercentage: total > 0 ? (normal / total) * 100 : 0,
  };
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}
