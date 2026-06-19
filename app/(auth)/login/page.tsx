import { getActiveCashier } from "@/lib/auth/cashier-session";
import { redirect } from "next/navigation";
import { LoginForm } from "./login-form";

export default async function LoginPage() {
  const cashier = await getActiveCashier();
  if (cashier) {
    redirect("/dashboard");
  }
  return <LoginForm />;
}
