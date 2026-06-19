import { requireActiveCashier } from "@/lib/auth/cashier-session";
import DashboardShell from "@/components/layout/dashboard-shell";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cashier = await requireActiveCashier();
  return (
    <DashboardShell cashierName={cashier.name} cashierCode={cashier.code}>
      {children}
    </DashboardShell>
  );
}
