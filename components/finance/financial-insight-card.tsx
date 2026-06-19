import { Sparkles, ArrowRight } from "lucide-react";
import { formatCurrency } from "@/lib/formatters/currency";
import { dummyAccounts } from "@/lib/data/finance";
import { dummyProducts } from "@/lib/data/inventory";

export default function FinancialInsightCard() {
  const totalBalance = dummyAccounts.reduce(
    (s, a) => s + a.currentBalance,
    0,
  );
  const lowStockCount = dummyProducts.filter(
    (p) => p.isActive && p.stock > 0 && p.stock <= p.minimumStock,
  ).length;
  const outOfStockCount = dummyProducts.filter(
    (p) => p.isActive && p.stock <= 0,
  ).length;

  let insightTitle: string;
  let insightDescription: string;

  if (totalBalance > 10000000) {
    insightTitle = "Likuiditas Cukup";
    insightDescription = `Total saldo ${formatCurrency(totalBalance)} mencukupi untuk kebutuhan operasional. ${lowStockCount > 0 ? `${lowStockCount} produk mendekati stok minimum — segera lakukan restok.` : ""}`;
  } else if (totalBalance > 0) {
    insightTitle = "Saldo Terbatas";
    insightDescription = `Total saldo ${formatCurrency(totalBalance)} perlu diperkuat. Pertimbangkan penambahan modal atau percepat penagihan piutang.`;
  } else {
    insightTitle = "Belum Ada Data Saldo";
    insightDescription = "Tambahkan dompet dan mulai catat transaksi untuk melihat wawasan keuangan.";
  }

  if (outOfStockCount > 0 && totalBalance > 0) {
    insightTitle = "Stok Habis Terdeteksi";
    insightDescription = `${outOfStockCount} produk sudah habis. Sisihkan dana dari total saldo untuk restok produk best-seller.`;
  }

  if (lowStockCount >= 5 && totalBalance > 0) {
    insightTitle = "Segera Restok";
    insightDescription = `${lowStockCount} produk mendekati stok habis. Prioritaskan pembelian stok agar tidak kehilangan penjualan.`;
  }

  return (
    <section className="rounded-3xl bg-primary p-5 shadow-card sm:p-8">
      <div className="flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-on-primary" aria-hidden="true" />
        <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-on-primary">
          WAWASAN KEUANGAN
        </span>
      </div>

      <h3 className="mt-4 text-lg font-bold text-on-primary leading-snug">
        {insightTitle}
      </h3>
      <p className="mt-2 text-sm text-on-primary/80 leading-relaxed">
        {insightDescription}
      </p>

      <a
        href="/wawasan-ai"
        className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-on-primary transition hover:text-on-primary/80 focus-visible:ring-2 focus-visible:ring-white/50"
      >
        Lihat Rekomendasi
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </a>
    </section>
  );
}
