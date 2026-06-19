import { clearCashierSession } from "@/lib/auth/cashier-session";
import { redirect } from "next/navigation";

export async function GET() {
  await clearCashierSession();
  redirect("/login");
}
