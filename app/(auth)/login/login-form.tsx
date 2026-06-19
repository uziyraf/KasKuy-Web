"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { login } from "./actions";

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(login, undefined);
  const router = useRouter();

  useEffect(() => {
    if (state?.success) {
      router.push("/dashboard");
    }
  }, [state, router]);

  return (
    <div className="flex min-h-dvh items-center justify-center bg-surface px-4">
      <div className="w-full max-w-sm rounded-2xl bg-surface-container-lowest p-8 shadow-card">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-primary">Kaskuy Web</h1>
          <p className="mt-1 text-sm text-on-surface-variant">
            Masuk sebagai kasir
          </p>
        </div>

        <form action={formAction} className="space-y-5">
          {state?.error && (
            <div className="rounded-lg bg-error-container px-4 py-3 text-sm font-medium text-on-error-container">
              {state.error}
            </div>
          )}

          <div>
            <label
              htmlFor="code"
              className="block text-sm font-medium text-on-surface"
            >
              Kode Kasir
            </label>
            <input
              id="code"
              name="code"
              type="text"
              required
              autoComplete="username"
              className="mt-1 block w-full rounded-xl border border-outline bg-surface-container-lowest px-4 py-3 text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              placeholder="cth: KASIR01"
            />
          </div>

          <div>
            <label
              htmlFor="pin"
              className="block text-sm font-medium text-on-surface"
            >
              PIN
            </label>
            <input
              id="pin"
              name="pin"
              type="password"
              required
              autoComplete="current-password"
              inputMode="numeric"
              maxLength={8}
              className="mt-1 block w-full rounded-xl border border-outline bg-surface-container-lowest px-4 py-3 text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              placeholder="******"
            />
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="flex w-full items-center justify-center rounded-xl bg-primary px-4 py-3 text-sm font-bold text-on-primary shadow transition-colors duration-200 hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending ? "Memproses…" : "Masuk"}
          </button>
        </form>
      </div>
    </div>
  );
}
