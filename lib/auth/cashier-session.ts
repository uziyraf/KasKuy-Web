import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import crypto from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";

const SESSION_COOKIE_NAME = "kas_session";
const SESSION_DURATION_MS = 12 * 60 * 60 * 1000;

function generateSessionToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export async function createCashierSession(cashierId: string): Promise<string> {
  const supabase = createAdminClient();
  const token = generateSessionToken();
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);

  const { error } = await supabase.from("cashier_auth_sessions").insert({
    cashier_id: cashierId,
    session_token_hash: tokenHash,
    expires_at: expiresAt.toISOString(),
  });

  if (error) {
    console.error("Failed to create cashier session:", error.message);
    throw new Error("Gagal membuat sesi kasir.");
  }

  return token;
}

export async function getActiveCashier(): Promise<{
  id: string;
  code: string;
  name: string;
} | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;

    const supabase = createAdminClient();
    const tokenHash = hashToken(token);

    const { data: session } = await supabase
      .from("cashier_auth_sessions")
      .select("cashier_id, expires_at, revoked_at")
      .eq("session_token_hash", tokenHash)
      .single();

    if (!session) return null;
    if (session.revoked_at) return null;
    if (new Date(session.expires_at) < new Date()) return null;

    const { data: cashier } = await supabase
      .from("cashier_accounts")
      .select("id, code, name")
      .eq("id", session.cashier_id)
      .eq("is_active", true)
      .single();

    return cashier;
  } catch {
    return null;
  }
}

export async function requireActiveCashier(): Promise<{
  id: string;
  code: string;
  name: string;
}> {
  const cashier = await getActiveCashier();
  if (!cashier) {
    redirect("/login");
  }
  return cashier;
}

export async function clearCashierSession(): Promise<void> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

    if (token) {
      const supabase = createAdminClient();
      const tokenHash = hashToken(token);
      await supabase
        .from("cashier_auth_sessions")
        .update({ revoked_at: new Date().toISOString() })
        .eq("session_token_hash", tokenHash);
    }

    cookieStore.delete(SESSION_COOKIE_NAME);
  } catch (error) {
    console.error("Failed to clear cashier session:", error);
  }
}
