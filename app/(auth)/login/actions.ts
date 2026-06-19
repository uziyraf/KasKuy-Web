"use server";

import { cookies } from "next/headers";
import { createAdminClient } from "@/lib/supabase/admin";
import { verifyPin } from "@/lib/auth/pin";
import { createCashierSession } from "@/lib/auth/cashier-session";

export async function login(
  _prevState: unknown,
  formData: FormData,
): Promise<{ error?: string; success?: boolean }> {
  const code = (formData.get("code") as string)?.trim();
  const pin = formData.get("pin") as string;

  if (!code || !pin) {
    return { error: "Kode kasir dan PIN harus diisi." };
  }

  const supabase = createAdminClient();

  const { data: cashier } = await supabase
    .from("cashier_accounts")
    .select("id, code, name, pin_hash, is_active")
    .eq("code", code)
    .single();

  if (!cashier) {
    return { error: "Kode kasir atau PIN salah." };
  }

  if (!cashier.is_active) {
    return { error: "Akun kasir tidak aktif." };
  }

  const valid = await verifyPin(pin, cashier.pin_hash);
  if (!valid) {
    return { error: "Kode kasir atau PIN salah." };
  }

  const rawToken = await createCashierSession(cashier.id);

  const cookieStore = await cookies();
  cookieStore.set("kas_session", rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  });

  await supabase
    .from("cashier_accounts")
    .update({ last_login_at: new Date().toISOString() })
    .eq("id", cashier.id);

  return { success: true };
}
