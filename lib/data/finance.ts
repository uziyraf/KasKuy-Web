export type FinancialAccount = {
  id: string;
  name: string;
  accountType: "CASH" | "BANK" | "QRIS" | "E_WALLET" | "TOPUP_CAPITAL" | "OTHER";
  currentBalance: number;
};

export type TransactionType = "expense" | "income";

export type FinancialTransactionPayload = {
  type: TransactionType;
  amount: number;
  accountId: string;
  category: string;
  transactionDate: string;
  description?: string;
};

export type WalletType = "cash" | "bank" | "ewallet" | "other";

export type Wallet = {
  id: string;
  name: string;
  type: WalletType;
  openingBalance: number;
  currentBalance: number;
};

export const walletTypes = [
  {
    value: "cash" as WalletType,
    label: "Kas Tunai",
    description: "Uang tunai yang disimpan di toko",
  },
  {
    value: "bank" as WalletType,
    label: "Rekening Bank",
    description: "Rekening bank usaha atau toko",
  },
  {
    value: "ewallet" as WalletType,
    label: "E-Wallet",
    description: "DANA, GoPay, OVO, dan dompet digital lainnya",
  },
  {
    value: "other" as WalletType,
    label: "Lainnya",
    description: "Akun keuangan selain kategori di atas",
  },
];

export const expenseCategories = [
  "Pembelian Stok",
  "Operasional",
  "Listrik dan Air",
  "Transportasi",
  "Gaji Pegawai",
  "Perawatan",
  "Lainnya",
] as const;

export const incomeCategories = [
  "Penambahan Modal",
  "Pendapatan Lain",
  "Pelunasan Piutang",
  "Penyesuaian Saldo",
  "Lainnya",
] as const;

export const dummyAccounts: FinancialAccount[] = [
  {
    id: "acc-kas-toko",
    name: "Kas Toko",
    accountType: "CASH",
    currentBalance: 2500000,
  },
  {
    id: "acc-rekening-bank",
    name: "Rekening Bank",
    accountType: "BANK",
    currentBalance: 15000000,
  },
  {
    id: "acc-ewallet",
    name: "E-Wallet",
    accountType: "E_WALLET",
    currentBalance: 500000,
  },
  {
    id: "acc-kas-pribadi",
    name: "Kas Pribadi",
    accountType: "CASH",
    currentBalance: 1000000,
  },
];

export function formatRupiah(value: number): string {
  return new Intl.NumberFormat("id-ID").format(value);
}

export function mapWalletTypeToAccountType(
  type: WalletType,
): FinancialAccount["accountType"] {
  switch (type) {
    case "cash":
      return "CASH";
    case "bank":
      return "BANK";
    case "ewallet":
      return "E_WALLET";
    case "other":
      return "OTHER";
  }
}
