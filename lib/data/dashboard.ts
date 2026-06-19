import type { LucideIcon } from "lucide-react";
import {
  ReceiptText,
  PackageCheck,
  ArrowUpRight,
  DollarSign,
} from "lucide-react";

export type Transaction = {
  id: string;
  date: string;
  service: string;
  amount: number;
  status: "success" | "pending" | "failed";
};

export type ActivityItem = {
  id: string;
  title: string;
  time: string;
  value?: number;
  valueLabel?: string;
  valueType: "income" | "expense" | "neutral";
  icon: LucideIcon;
};

export type DashboardData = {
  totalToko: number;
  totalBensin: number;
  totalTopup: number;
  transactions: Transaction[];
  cashAvailable: number;
  assetValue: number;
  sparklineData: number[];
  activities: ActivityItem[];
  growthPercentage: number;
};

export const dashboardData: DashboardData = {
  totalToko: 12500000,
  totalBensin: 8200000,
  totalTopup: 5400000,

  transactions: [
    {
      id: "TRX-8821",
      date: "24 Okt 2023",
      service: "Toko Barang",
      amount: 150000,
      status: "success",
    },
    {
      id: "TRX-8820",
      date: "24 Okt 2023",
      service: "Bensin",
      amount: 200000,
      status: "success",
    },
    {
      id: "TRX-8819",
      date: "23 Okt 2023",
      service: "Top Up",
      amount: 50000,
      status: "success",
    },
    {
      id: "TRX-8818",
      date: "23 Okt 2023",
      service: "Toko Barang",
      amount: 85000,
      status: "success",
    },
    {
      id: "TRX-8817",
      date: "22 Okt 2023",
      service: "Transfer",
      amount: 250000,
      status: "success",
    },
  ],

  cashAvailable: 24500000,
  assetValue: 182900000,
  growthPercentage: 12,

  sparklineData: [
    18, 22, 20, 25, 28, 24, 30, 35, 32, 38, 42, 40, 45, 48,
  ],

  activities: [
    {
      id: "ACT-001",
      title: "Transaksi Retail #8821",
      time: "5 menit yang lalu",
      value: 154000,
      valueType: "income",
      icon: ReceiptText,
    },
    {
      id: "ACT-002",
      title: "Update Stok: Beras Ramos",
      time: "1 jam yang lalu",
      valueLabel: "45 sak",
      valueType: "neutral",
      icon: PackageCheck,
    },
    {
      id: "ACT-003",
      title: "Pindah Dana ke QRIS",
      time: "3 jam yang lalu",
      value: 500000,
      valueType: "expense",
      icon: ArrowUpRight,
    },
    {
      id: "ACT-004",
      title: "Pembayaran Listrik",
      time: "5 jam yang lalu",
      value: 350000,
      valueType: "expense",
      icon: DollarSign,
    },
  ],
};
