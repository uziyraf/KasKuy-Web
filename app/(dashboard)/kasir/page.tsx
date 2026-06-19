"use client";

import { useEffect, useRef, useState, type ComponentType, type SVGProps } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  Banknote,
  Bell,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  CreditCard,
  Download,
  Droplets,
  FileText,
  Fuel,
  LayoutGrid,
  Plus,
  Printer,
  ReceiptText,
  RefreshCw,
  Send,
  ShoppingBasket,
  Smartphone,
  Store,
  TrendingUp,
  UsersRound,
  WalletCards,
  X,
} from "lucide-react";
import TopUpTransferForm from "@/components/kasir/top-up-transfer-form";
import FuelCashierForm from "@/components/kasir/fuel-cashier-form";
import StoreCashierForm from "@/components/kasir/store-cashier-form";

type ViewState = "dashboard" | "barang" | "bensin" | "jasa" | "history";
type TrendDirection = "up" | "down";
type ActivityStatus = "Success" | "Pending" | "Failed";

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

type KpiCard = {
  title: string;
  value: string;
  trend: string;
  trendDirection: TrendDirection;
  icon: IconComponent;
};

type ServicePerformance = {
  name: string;
  description: string;
  transactions: number;
  revenue: string;
  profit: string;
  customers: number;
  icon: IconComponent;
};

type CashierActivity = {
  time: string;
  id: string;
  cashier: string;
  service: string;
  amount: string;
  status: ActivityStatus;
};

type ServiceHistory = CashierActivity & {
  customer: string;
  paymentMethod: string;
  profit: string;
};

type SuccessfulTransaction = {
  id: string;
  dateTime: string;
  cashier: string;
  serviceType: string;
  customer: string;
  paymentMethod: string;
  sourceFund: string;
  serviceDetail: string;
  totalPayment: string;
};

const kpiCards: KpiCard[] = [
  {
    title: "Total Penjualan Hari Ini",
    value: "Rp18.740.000",
    trend: "+12,8% dari kemarin",
    trendDirection: "up",
    icon: TrendingUp,
  },
  {
    title: "Total Transaksi",
    value: "286",
    trend: "+24 transaksi",
    trendDirection: "up",
    icon: ReceiptText,
  },
  {
    title: "Pendapatan Bersih",
    value: "Rp3.920.000",
    trend: "+8,4% dari kemarin",
    trendDirection: "up",
    icon: CircleDollarSign,
  },
  {
    title: "Saldo Kas Saat Ini",
    value: "Rp12.560.000",
    trend: "-3,1% setelah setor",
    trendDirection: "down",
    icon: WalletCards,
  },
];

const servicePerformance: ServicePerformance[] = [
  {
    name: "Toko Barang",
    description: "Retail harian dan kebutuhan rumah",
    transactions: 138,
    revenue: "Rp9.860.000",
    profit: "Rp1.940.000",
    customers: 112,
    icon: ShoppingBasket,
  },
  {
    name: "Top Up & Transfer",
    description: "E-wallet, pulsa, dan kirim dana",
    transactions: 74,
    revenue: "Rp4.280.000",
    profit: "Rp870.000",
    customers: 68,
    icon: Smartphone,
  },
  {
    name: "PPOB / Tagihan",
    description: "PLN, BPJS, PDAM, dan internet",
    transactions: 41,
    revenue: "Rp2.150.000",
    profit: "Rp430.000",
    customers: 39,
    icon: CreditCard,
  },
  {
    name: "Bensin",
    description: "Penjualan BBM eceran terpantau",
    transactions: 33,
    revenue: "Rp2.450.000",
    profit: "Rp680.000",
    customers: 31,
    icon: Fuel,
  },
];

const salesChart = [
  { hour: "08", value: 28 },
  { hour: "09", value: 44 },
  { hour: "10", value: 58 },
  { hour: "11", value: 48 },
  { hour: "12", value: 72 },
  { hour: "13", value: 64 },
  { hour: "14", value: 86 },
  { hour: "15", value: 76 },
  { hour: "16", value: 92 },
  { hour: "17", value: 81 },
];

const cashierActivities: CashierActivity[] = [
  {
    time: "13:58",
    id: "TRX-240617-1028",
    cashier: "Sinta",
    service: "Toko Barang",
    amount: "Rp248.000",
    status: "Success",
  },
  {
    time: "13:46",
    id: "TRX-240617-1027",
    cashier: "Rizky",
    service: "PPOB PLN",
    amount: "Rp352.500",
    status: "Pending",
  },
  {
    time: "13:31",
    id: "TRX-240617-1026",
    cashier: "Maya",
    service: "Transfer BRI",
    amount: "Rp1.500.000",
    status: "Success",
  },
  {
    time: "13:12",
    id: "TRX-240617-1025",
    cashier: "Sinta",
    service: "Bensin",
    amount: "Rp75.000",
    status: "Success",
  },
  {
    time: "12:59",
    id: "TRX-240617-1024",
    cashier: "Rizky",
    service: "Top Up DANA",
    amount: "Rp200.000",
    status: "Failed",
  },
];

const cashierMonitoring = [
  { label: "Kasir Aktif", value: "6 orang", detail: "Terdaftar hari ini" },
  { label: "Kasir Sedang Bertugas", value: "3 orang", detail: "Shift siang berjalan" },
  { label: "Kasir Offline", value: "2 orang", detail: "Menunggu shift malam" },
];

const cashInfo = [
  { label: "Modal Awal", value: "Rp5.000.000" },
  { label: "Uang Masuk", value: "Rp18.740.000" },
  { label: "Uang Keluar", value: "Rp11.180.000" },
  { label: "Saldo Akhir", value: "Rp12.560.000" },
];

const notifications = [
  { title: "Transaksi berhasil", description: "TRX-240617-1028 tersimpan oleh Sinta", tone: "bg-emerald-500" },
  { title: "Stok menipis", description: "Beras Ramos 5kg tersisa 7 pcs", tone: "bg-amber-500" },
  { title: "PPOB pending", description: "Pembayaran PLN menunggu konfirmasi provider", tone: "bg-yellow-500" },
  { title: "Shift kasir berganti", description: "Rizky mulai shift siang pukul 13:00", tone: "bg-teal-500" },
];

const quickActions = [
  { label: "Transaksi Baru", icon: Store, view: "barang" as const },
  { label: "Top Up", icon: Smartphone, view: "jasa" as const },
  { label: "Bayar Tagihan", icon: FileText, view: "jasa" as const },
  { label: "Transfer", icon: Send, view: "jasa" as const },
  { label: "Cetak Struk", icon: Printer, view: "dashboard" as const },
  { label: "Rekap Harian", icon: ReceiptText, view: "dashboard" as const },
];

const serviceHistory: Record<string, ServiceHistory[]> = {
  "Toko Barang": [
    { time: "13:58", id: "TRX-240617-1028", cashier: "Sinta", service: "Toko Barang", customer: "Bu Rani", paymentMethod: "QRIS", amount: "Rp248.000", profit: "Rp46.500", status: "Success" },
    { time: "13:21", id: "TRX-240617-1023", cashier: "Maya", service: "Toko Barang", customer: "Pak Joko", paymentMethod: "Tunai", amount: "Rp185.000", profit: "Rp32.000", status: "Success" },
    { time: "12:44", id: "TRX-240617-1018", cashier: "Sinta", service: "Toko Barang", customer: "Dewi", paymentMethod: "Transfer", amount: "Rp410.000", profit: "Rp78.000", status: "Success" },
  ],
  "Top Up & Transfer": [
    { time: "13:31", id: "TRX-240617-1026", cashier: "Maya", service: "Transfer BRI", customer: "Agus Saputra", paymentMethod: "Tunai", amount: "Rp1.500.000", profit: "Rp15.000", status: "Success" },
    { time: "12:59", id: "TRX-240617-1024", cashier: "Rizky", service: "Top Up DANA", customer: "Nabila", paymentMethod: "Tunai", amount: "Rp200.000", profit: "Rp3.000", status: "Failed" },
    { time: "11:35", id: "TRX-240617-1009", cashier: "Sinta", service: "Pulsa Telkomsel", customer: "Fajar", paymentMethod: "QRIS", amount: "Rp102.000", profit: "Rp4.000", status: "Success" },
  ],
  "PPOB / Tagihan": [
    { time: "13:46", id: "TRX-240617-1027", cashier: "Rizky", service: "PPOB PLN", customer: "Pak Herman", paymentMethod: "Tunai", amount: "Rp352.500", profit: "Rp5.500", status: "Pending" },
    { time: "11:18", id: "TRX-240617-1006", cashier: "Maya", service: "BPJS", customer: "Ibu Lina", paymentMethod: "QRIS", amount: "Rp151.000", profit: "Rp3.500", status: "Success" },
    { time: "10:52", id: "TRX-240617-1002", cashier: "Rizky", service: "PDAM", customer: "Dimas", paymentMethod: "Tunai", amount: "Rp89.500", profit: "Rp2.500", status: "Success" },
  ],
  Bensin: [
    { time: "13:12", id: "TRX-240617-1025", cashier: "Sinta", service: "Bensin", customer: "Pak Budi", paymentMethod: "Tunai", amount: "Rp75.000", profit: "Rp9.000", status: "Success" },
    { time: "12:27", id: "TRX-240617-1015", cashier: "Rizky", service: "Bensin", customer: "Kurir Ardi", paymentMethod: "QRIS", amount: "Rp50.000", profit: "Rp6.000", status: "Success" },
    { time: "09:42", id: "TRX-240617-0991", cashier: "Maya", service: "Bensin", customer: "Wahyu", paymentMethod: "Tunai", amount: "Rp100.000", profit: "Rp12.000", status: "Success" },
  ],
};

const statusStyles: Record<ActivityStatus, string> = {
  Success: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
  Pending: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
  Failed: "bg-rose-50 text-rose-700 ring-1 ring-rose-200",
};

export default function KasirPage() {
  const [view, setView] = useState<ViewState>("dashboard");
  const [activeRange, setActiveRange] = useState("Hari Ini");
  const [selectedService, setSelectedService] = useState(servicePerformance[0].name);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [latestSuccessfulTransaction, setLatestSuccessfulTransaction] =
    useState<SuccessfulTransaction | null>(null);
  const printButtonRef = useRef<HTMLButtonElement>(null);

  const selectedServiceHistory = serviceHistory[selectedService] ?? [];

  const openServiceHistory = (serviceName: string) => {
    setSelectedService(serviceName);
    setView("history");
  };

  const openActivityDetail = (activity: CashierActivity) => {
    const normalizedService = activity.service.toLowerCase();

    if (
      normalizedService.includes("top up") ||
      normalizedService.includes("transfer") ||
      normalizedService.includes("ppob")
    ) {
      setView("jasa");
      return;
    }

    if (normalizedService.includes("bensin")) {
      setView("bensin");
      return;
    }

    setView("barang");
  };

  const closeSuccessModal = () => setIsSuccessModalOpen(false);
  const printReceipt = () => window.print();

  const handleTransactionSuccess = (
    transaction: Omit<SuccessfulTransaction, "id" | "dateTime" | "cashier">,
  ) => {
    const now = new Date();

    setLatestSuccessfulTransaction({
      ...transaction,
      id: `TRX-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}-${String(now.getHours()).padStart(2, "0")}${String(now.getMinutes()).padStart(2, "0")}${String(now.getSeconds()).padStart(2, "0")}`,
      dateTime: now.toLocaleString("id-ID", {
        dateStyle: "long",
        timeStyle: "short",
      }),
      cashier: "Kasir Aktif",
    });
    setView("dashboard");
    setIsSuccessModalOpen(true);
  };

  const closeSuccessModalAndStartNew = () => {
    setIsSuccessModalOpen(false);
    setView("barang");
  };

  useEffect(() => {
    if (!isSuccessModalOpen) return;

    printButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeSuccessModal();
      }

      if (event.key === "Enter") {
        event.preventDefault();
        printReceipt();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSuccessModalOpen]);

  if (view === "jasa") {
    return (
      <div className="py-4 sm:py-6">
        <button
          type="button"
          onClick={() => setView("dashboard")}
          className="mb-4 inline-flex h-11 items-center rounded-2xl bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
        >
          Kembali ke Dashboard
        </button>
        <TopUpTransferForm />
      </div>
    );
  }

  if (view === "history") {
    const serviceSummary = servicePerformance.find(
      (service) => service.name === selectedService,
    );
    const SummaryIcon = serviceSummary?.icon ?? ReceiptText;

    return (
      <div className="space-y-6 py-4 text-slate-900 sm:py-6">
        <button
          type="button"
          onClick={() => setView("dashboard")}
          className="inline-flex h-11 items-center gap-2 rounded-2xl bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          Kembali ke Dashboard
        </button>

        <section className="rounded-[2rem] bg-white p-5 shadow-[0_12px_32px_rgba(15,23,42,0.07)] ring-1 ring-slate-100 sm:p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
                <SummaryIcon className="h-7 w-7" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-semibold text-teal-700">Histori Layanan</p>
                <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                  {selectedService}
                </h1>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                  Semua transaksi dummy terbaru dari card performa layanan {selectedService}.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3 rounded-3xl bg-slate-50 p-3 ring-1 ring-slate-100">
              <div>
                <p className="text-xs font-semibold text-slate-500">Transaksi</p>
                <p className="mt-1 text-lg font-bold text-slate-950">{serviceSummary?.transactions ?? 0}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">Omset</p>
                <p className="mt-1 text-lg font-bold text-slate-950">{serviceSummary?.revenue}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">Profit</p>
                <p className="mt-1 text-lg font-bold text-teal-700">{serviceSummary?.profit}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-[2rem] bg-white p-5 shadow-[0_12px_32px_rgba(15,23,42,0.07)] ring-1 ring-slate-100 sm:p-6">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Data Histori Transaksi</h2>
              <p className="text-sm text-slate-500">Detail transaksi, pelanggan, metode bayar, dan profit.</p>
            </div>
            <select
              value={selectedService}
              onChange={(event) => setSelectedService(event.target.value)}
              className="h-11 rounded-2xl bg-slate-50 px-4 text-sm font-semibold text-slate-700 ring-1 ring-slate-200 transition focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
            >
              {servicePerformance.map((service) => (
                <option key={service.name}>{service.name}</option>
              ))}
            </select>
          </div>

          <div className="hidden overflow-hidden rounded-3xl ring-1 ring-slate-100 md:block">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-4 font-semibold">Waktu</th>
                  <th className="px-4 py-4 font-semibold">ID Transaksi</th>
                  <th className="px-4 py-4 font-semibold">Pelanggan</th>
                  <th className="px-4 py-4 font-semibold">Kasir</th>
                  <th className="px-4 py-4 font-semibold">Metode</th>
                  <th className="px-4 py-4 font-semibold">Nominal</th>
                  <th className="px-4 py-4 font-semibold">Profit</th>
                  <th className="px-4 py-4 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {selectedServiceHistory.map((item) => (
                  <tr key={item.id} className="transition hover:bg-slate-50/80">
                    <td className="px-4 py-4 font-medium text-slate-700">{item.time}</td>
                    <td className="px-4 py-4 font-semibold text-slate-950">{item.id}</td>
                    <td className="px-4 py-4 text-slate-600">{item.customer}</td>
                    <td className="px-4 py-4 text-slate-600">{item.cashier}</td>
                    <td className="px-4 py-4 text-slate-600">{item.paymentMethod}</td>
                    <td className="px-4 py-4 font-semibold text-slate-950">{item.amount}</td>
                    <td className="px-4 py-4 font-semibold text-teal-700">{item.profit}</td>
                    <td className="px-4 py-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[item.status]}`}>
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-3 md:hidden">
            {selectedServiceHistory.map((item) => (
              <article key={item.id} className="rounded-3xl bg-slate-50 p-4 ring-1 ring-slate-100">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-slate-500">{item.time} • {item.cashier}</p>
                    <h3 className="mt-1 font-semibold text-slate-950">{item.id}</h3>
                    <p className="mt-1 text-sm text-slate-600">{item.customer} • {item.paymentMethod}</p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[item.status]}`}>
                    {item.status}
                  </span>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-slate-500">Nominal</p>
                    <p className="font-bold text-slate-950">{item.amount}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Profit</p>
                    <p className="font-bold text-teal-700">{item.profit}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-6 py-4 text-slate-900 sm:py-6">
      <section className="overflow-hidden rounded-[2rem] bg-gradient-to-br from-teal-700 via-teal-600 to-slate-800 p-5 text-white shadow-[0_20px_60px_rgba(15,118,110,0.22)] sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold ring-1 ring-white/20">
              <LayoutGrid className="h-4 w-4" aria-hidden="true" />
              POS & Payment Command Center
            </div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Dashboard Kasir Terpadu
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-teal-50 sm:text-base">
              Pantau seluruh aktivitas penjualan dan layanan dalam satu tempat.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:min-w-[480px]">
            <button
              type="button"
              onClick={() => setView("barang")}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-white px-4 text-sm font-semibold text-teal-700 shadow-sm transition hover:-translate-y-0.5 hover:bg-teal-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <ShoppingBasket className="h-4 w-4" aria-hidden="true" />
              Transaksi Baru
            </button>
            <button
              type="button"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-white/12 px-4 text-sm font-semibold text-white ring-1 ring-white/25 transition hover:bg-white/18 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <WalletCards className="h-4 w-4" aria-hidden="true" />
              Tutup Kas
            </button>
            <button
              type="button"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-white/12 px-4 text-sm font-semibold text-white ring-1 ring-white/25 transition hover:bg-white/18 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              Cetak Laporan
            </button>
          </div>
        </div>
      </section>

      <section className="rounded-[2rem] bg-white p-4 shadow-[0_12px_32px_rgba(15,23,42,0.07)] ring-1 ring-slate-100 sm:p-5">
        <div className="flex flex-col gap-3 rounded-3xl bg-slate-50 p-3 lg:flex-row lg:items-center">

          <select className="h-11 rounded-2xl bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200 transition focus:outline-none focus:ring-2 focus:ring-teal-600" defaultValue="Semua Layanan">
            <option>Semua Layanan</option>
            <option>Toko Barang</option>
            <option>PPOB</option>
            <option>Top Up & Transfer</option>
            <option>Bensin</option>
          </select>

          <select className="h-11 rounded-2xl bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200 transition focus:outline-none focus:ring-2 focus:ring-teal-600" defaultValue="Semua Shift">
            <option>Semua Shift</option>
            <option>Pagi</option>
            <option>Siang</option>
            <option>Malam</option>
          </select>

          <label className="relative">
            <span className="sr-only">Filter periode</span>
            <CalendarDays className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <select className="h-11 rounded-2xl bg-white pl-11 pr-4 text-sm font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200 transition focus:outline-none focus:ring-2 focus:ring-teal-600" defaultValue="Hari Ini">
              <option>Hari Ini</option>
              <option>Kemarin</option>
              <option>Minggu Ini</option>
              <option>Bulan Ini</option>
              <option>Custom Range</option>
            </select>
          </label>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:flex lg:shrink-0">
            <button type="button" title="Perbarui Data" aria-label="Perbarui Data" className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600">
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span className="lg:hidden">Refresh</span>
            </button>
            <button type="button" onClick={() => setView("barang")} className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-teal-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600">
              <Plus className="h-4 w-4" aria-hidden="true" />
              Transaksi Baru
            </button>
            <button type="button" className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-orange-500 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500">
              <Banknote className="h-4 w-4" aria-hidden="true" />
              Tutup Kas
            </button>
            <button type="button" className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600">
              <Download className="h-4 w-4" aria-hidden="true" />
              Export Laporan
            </button>
          </div>
        </div>
      </section>

      <section aria-labelledby="today-summary-title">
        <div className="mb-4 flex items-center justify-between">
          <h2 id="today-summary-title" className="text-lg font-semibold text-slate-900">
            Ringkasan Hari Ini
          </h2>
          <span className="hidden text-sm text-slate-500 sm:inline">Rabu, 17 Juni 2026</span>
        </div>
        <div className="-mx-4 flex gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:px-0 lg:grid-cols-4">
          {kpiCards.map((card) => {
            const Icon = card.icon;
            const TrendIcon = card.trendDirection === "up" ? ArrowUpRight : ArrowDownRight;
            return (
              <article
                key={card.title}
                className="min-w-[260px] rounded-3xl bg-white p-5 shadow-[0_12px_32px_rgba(15,23,42,0.07)] ring-1 ring-slate-100 sm:min-w-0"
              >
                <div className="mb-5 flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${card.trendDirection === "up"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-rose-50 text-rose-700"
                      }`}
                  >
                    <TrendIcon className="h-3.5 w-3.5" aria-hidden="true" />
                    {card.trend}
                  </span>
                </div>
                <p className="text-sm font-medium text-slate-500">{card.title}</p>
                <p className="mt-2 text-2xl font-bold tracking-tight text-slate-950">{card.value}</p>
              </article>
            );
          })}
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.35fr_0.65fr]">
        <section className="rounded-[2rem] bg-white p-5 shadow-[0_12px_32px_rgba(15,23,42,0.07)] ring-1 ring-slate-100 sm:p-6">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Performa Layanan</h2>
              <p className="text-sm text-slate-500">Omset, profit, dan pelanggan per layanan.</p>
            </div>
            <button
              className="inline-flex items-center gap-2 text-sm font-semibold text-teal-700"
              type="button"
              onClick={() => openServiceHistory(servicePerformance[0].name)}
            >
              Lihat semua <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {servicePerformance.map((service) => {
              const Icon = service.icon;
              return (
                <article key={service.name} className="rounded-3xl bg-slate-50 p-4 ring-1 ring-slate-100 transition hover:-translate-y-0.5 hover:bg-teal-50/60">
                  <button
                    type="button"
                    onClick={() => openServiceHistory(service.name)}
                    className="w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                    aria-label={`Lihat histori layanan ${service.name}`}
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-teal-700 shadow-sm">
                        <Icon className="h-6 w-6" aria-hidden="true" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-slate-900">{service.name}</h3>
                        <p className="mt-1 text-xs leading-5 text-slate-500">{service.description}</p>
                      </div>
                    </div>
                    <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <dt className="text-slate-500">Transaksi</dt>
                        <dd className="font-semibold text-slate-950">{service.transactions}</dd>
                      </div>
                      <div>
                        <dt className="text-slate-500">Omset</dt>
                        <dd className="font-semibold text-slate-950">{service.revenue}</dd>
                      </div>
                      <div>
                        <dt className="text-slate-500">Profit</dt>
                        <dd className="font-semibold text-teal-700">{service.profit}</dd>
                      </div>
                      <div>
                        <dt className="text-slate-500">Pelanggan</dt>
                        <dd className="font-semibold text-slate-950">{service.customers}</dd>
                      </div>
                    </dl>
                  </button>
                  {service.name === "Bensin" && (
                    <button
                      type="button"
                      onClick={() => setView("bensin")}
                      className="mt-4 inline-flex h-10 items-center rounded-2xl bg-teal-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                    >
                      Buka Kasir Bensin
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        <section className="rounded-[2rem] bg-white p-5 shadow-[0_12px_32px_rgba(15,23,42,0.07)] ring-1 ring-slate-100 sm:p-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Monitoring Kasir</h2>
              <p className="text-sm text-slate-500">Status petugas operasional.</p>
            </div>
            <UsersRound className="h-6 w-6 text-teal-700" aria-hidden="true" />
          </div>
          <div className="space-y-3">
            {cashierMonitoring.map((item) => (
              <div key={item.label} className="rounded-3xl bg-slate-50 p-4 ring-1 ring-slate-100">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-slate-500">{item.label}</p>
                    <p className="mt-1 text-xl font-bold text-slate-950">{item.value}</p>
                  </div>
                  <span className="rounded-full bg-teal-100 px-3 py-1 text-xs font-semibold text-teal-800">Live</span>
                </div>
                <p className="mt-2 text-xs text-slate-500">{item.detail}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="rounded-[2rem] bg-white p-5 shadow-[0_12px_32px_rgba(15,23,42,0.07)] ring-1 ring-slate-100 sm:p-6">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Grafik Penjualan</h2>
            <p className="text-sm text-slate-500">Penjualan per jam dalam format ringkas.</p>
          </div>
          <div className="flex rounded-2xl bg-slate-100 p-1">
            {["Hari Ini", "Minggu Ini", "Bulan Ini"].map((range) => (
              <button
                key={range}
                type="button"
                onClick={() => setActiveRange(range)}
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${activeRange === range ? "bg-white text-teal-700 shadow-sm" : "text-slate-500 hover:text-slate-900"
                  }`}
              >
                {range}
              </button>
            ))}
          </div>
        </div>
        <div className="relative h-64 overflow-hidden rounded-3xl bg-gradient-to-b from-teal-50 to-white p-4 ring-1 ring-slate-100">
          <div className="absolute inset-x-6 top-8 h-px bg-slate-200" />
          <div className="absolute inset-x-6 top-24 h-px bg-slate-200" />
          <div className="absolute inset-x-6 top-40 h-px bg-slate-200" />
          <div className="flex h-full items-end gap-3 pt-8">
            {salesChart.map((point, index) => (
              <div key={point.hour} className="flex flex-1 flex-col items-center gap-2">
                <div className="relative flex h-44 w-full items-end justify-center">
                  {index > 0 && (
                    <div className="absolute bottom-[var(--bar-height)] left-[-50%] h-1 w-full rounded-full bg-teal-300/70" />
                  )}
                  <div
                    className="w-full max-w-10 rounded-t-2xl bg-gradient-to-t from-teal-700 to-teal-400 shadow-[0_10px_24px_rgba(20,184,166,0.26)]"
                    style={{ height: `${point.value}%` }}
                    aria-label={`Jam ${point.hour}.00 penjualan ${point.value} persen`}
                  />
                </div>
                <span className="text-xs font-semibold text-slate-500">{point.hour}.00</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <section className="rounded-[2rem] bg-white p-5 shadow-[0_12px_32px_rgba(15,23,42,0.07)] ring-1 ring-slate-100 sm:p-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Aktivitas Kasir</h2>
              <p className="text-sm text-slate-500">Transaksi terbaru dari semua layanan.</p>
            </div>
            <Clock3 className="h-6 w-6 text-teal-700" aria-hidden="true" />
          </div>

          <div className="hidden overflow-hidden rounded-3xl ring-1 ring-slate-100 md:block">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-4 font-semibold">Waktu</th>
                  <th className="px-4 py-4 font-semibold">ID Transaksi</th>
                  <th className="px-4 py-4 font-semibold">Kasir</th>
                  <th className="px-4 py-4 font-semibold">Layanan</th>
                  <th className="px-4 py-4 font-semibold">Nominal</th>
                  <th className="px-4 py-4 font-semibold">Status</th>
                  <th className="px-4 py-4 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {cashierActivities.map((activity) => (
                  <tr key={activity.id} className="transition hover:bg-slate-50/80">
                    <td className="px-4 py-4 font-medium text-slate-700">{activity.time}</td>
                    <td className="px-4 py-4 font-semibold text-slate-950">{activity.id}</td>
                    <td className="px-4 py-4 text-slate-600">{activity.cashier}</td>
                    <td className="px-4 py-4 text-slate-600">{activity.service}</td>
                    <td className="px-4 py-4 font-semibold text-slate-950">{activity.amount}</td>
                    <td className="px-4 py-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[activity.status]}`}>
                        {activity.status}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => openActivityDetail(activity)}
                        className="font-semibold text-teal-700 hover:text-teal-800"
                      >
                        Detail
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-3 md:hidden">
            {cashierActivities.map((activity) => (
              <article key={activity.id} className="rounded-3xl bg-slate-50 p-4 ring-1 ring-slate-100">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-slate-500">{activity.time} • {activity.cashier}</p>
                    <h3 className="mt-1 font-semibold text-slate-950">{activity.id}</h3>
                    <p className="mt-1 text-sm text-slate-600">{activity.service}</p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[activity.status]}`}>
                    {activity.status}
                  </span>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <p className="font-bold text-slate-950">{activity.amount}</p>
                  <button
                    type="button"
                    onClick={() => openActivityDetail(activity)}
                    className="text-sm font-semibold text-teal-700"
                  >
                    Detail
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <div className="space-y-6">
          <section className="rounded-[2rem] bg-white p-5 shadow-[0_12px_32px_rgba(15,23,42,0.07)] ring-1 ring-slate-100 sm:p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
                <Banknote className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Informasi Kas</h2>
                <p className="text-sm text-slate-500">Ringkasan arus kas shift ini.</p>
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-3">
              {cashInfo.map((item) => (
                <div key={item.label} className="rounded-3xl bg-slate-50 p-4 ring-1 ring-slate-100">
                  <dt className="text-xs font-semibold text-slate-500">{item.label}</dt>
                  <dd className="mt-2 text-lg font-bold text-slate-950">{item.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="rounded-[2rem] bg-white p-5 shadow-[0_12px_32px_rgba(15,23,42,0.07)] ring-1 ring-slate-100 sm:p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
                <Bell className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Notifikasi Sistem</h2>
                <p className="text-sm text-slate-500">Aktivitas penting terbaru.</p>
              </div>
            </div>
            <div className="space-y-4">
              {notifications.map((item) => (
                <div key={item.title} className="flex gap-3">
                  <span className={`mt-1 h-2.5 w-2.5 rounded-full ${item.tone}`} />
                  <div>
                    <p className="text-sm font-semibold text-slate-950">{item.title}</p>
                    <p className="mt-1 text-sm leading-5 text-slate-500">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      <section className="rounded-[2rem] bg-slate-900 p-5 text-white shadow-[0_12px_32px_rgba(15,23,42,0.12)] sm:p-6">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">Quick Action</h2>
            <p className="text-sm text-slate-300">Akses cepat untuk operasional kasir.</p>
          </div>
          <Droplets className="h-6 w-6 text-teal-300" aria-hidden="true" />
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-6">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.label}
                type="button"
                onClick={() => setView(action.view)}
                className="group flex min-h-28 flex-col items-start justify-between rounded-3xl bg-white/10 p-4 text-left ring-1 ring-white/10 transition hover:-translate-y-0.5 hover:bg-teal-500/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-teal-700 shadow-sm transition group-hover:scale-105">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="text-sm font-semibold">{action.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {view === "bensin" && (
        <FuelCashierForm
          onClose={() => setView("dashboard")}
          onSuccess={handleTransactionSuccess}
        />
      )}

      {view === "barang" && (
        <StoreCashierForm
          onClose={() => setView("dashboard")}
          onSuccess={handleTransactionSuccess}
        />
      )}

      {isSuccessModalOpen && latestSuccessfulTransaction && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-slate-950/55 px-4 py-6 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="success-modal-title"
        >
          <div className="my-auto max-h-[calc(100vh-3rem)] w-full max-w-[420px] overflow-y-auto rounded-[20px] bg-white shadow-[0_24px_80px_rgba(15,23,42,0.28)] ring-1 ring-slate-200">
            <div className="relative px-6 py-5 font-mono text-sm text-slate-900">
              <button
                type="button"
                onClick={closeSuccessModal}
                className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                aria-label="Tutup nota transaksi"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>

              <header className="border-b border-dashed border-slate-300 pb-4 text-center">
                <p className="text-base font-black tracking-[0.2em] text-slate-950">KASKUY POS</p>
                <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-slate-500">Nota Pembelian</p>
                <h2 id="success-modal-title" className="mt-4 text-lg font-black text-slate-950">
                  TRANSAKSI BERHASIL
                </h2>
              </header>

              <dl className="space-y-2 border-b border-dashed border-slate-300 py-4 text-xs">
                <div className="flex justify-between gap-4">
                  <dt>No. Nota</dt>
                  <dd className="text-right font-semibold">{latestSuccessfulTransaction.id}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt>Tanggal</dt>
                  <dd className="text-right font-semibold">{latestSuccessfulTransaction.dateTime}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt>Kasir</dt>
                  <dd className="text-right font-semibold">{latestSuccessfulTransaction.cashier}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt>Pelanggan</dt>
                  <dd className="text-right font-semibold">{latestSuccessfulTransaction.customer}</dd>
                </div>
              </dl>

              <section className="border-b border-dashed border-slate-300 py-4" aria-label="Detail pembelian">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-bold uppercase text-slate-950">{latestSuccessfulTransaction.serviceType}</p>
                    <p className="mt-1 text-xs text-slate-500">{latestSuccessfulTransaction.serviceDetail}</p>
                  </div>
                  <p className="shrink-0 font-bold text-slate-950">{latestSuccessfulTransaction.totalPayment}</p>
                </div>
              </section>

              <dl className="space-y-2 border-b border-dashed border-slate-300 py-4 text-xs">
                <div className="flex justify-between gap-4">
                  <dt>Metode Bayar</dt>
                  <dd className="text-right font-semibold">{latestSuccessfulTransaction.paymentMethod}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt>Sumber Dana</dt>
                  <dd className="text-right font-semibold">{latestSuccessfulTransaction.sourceFund}</dd>
                </div>
                <div className="flex justify-between gap-4 text-base font-black text-slate-950">
                  <dt>TOTAL</dt>
                  <dd>{latestSuccessfulTransaction.totalPayment}</dd>
                </div>
              </dl>

              <p className="py-4 text-center text-xs leading-5 text-slate-500">
                Terima kasih telah bertransaksi di KasKuy.
                <br />
                Barang/jasa yang sudah dibeli tidak dapat dibatalkan.
              </p>

              <div className="grid gap-3 pt-1 sm:grid-cols-2 print:hidden">
                <button
                  ref={printButtonRef}
                  type="button"
                  onClick={printReceipt}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-teal-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
                >
                  <Printer className="h-4 w-4" aria-hidden="true" />
                  Cetak
                </button>
                <button
                  type="button"
                  onClick={closeSuccessModal}
                  className="inline-flex h-11 items-center justify-center rounded-2xl bg-slate-100 px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
