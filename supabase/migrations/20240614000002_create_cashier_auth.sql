-- Migration: Create cashier auth infrastructure
-- Tables: cashier_accounts, cashier_auth_sessions

-- 0. Enable pgcrypto for gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. cashier_accounts — master data kasir
CREATE TABLE public.cashier_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  pin_hash TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.cashier_accounts ENABLE ROW LEVEL SECURITY;

-- 2. cashier_auth_sessions — session token tracking
CREATE TABLE public.cashier_auth_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cashier_id UUID NOT NULL REFERENCES public.cashier_accounts(id) ON DELETE CASCADE,
  session_token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.cashier_auth_sessions ENABLE ROW LEVEL SECURITY;

-- Indexes
CREATE INDEX idx_cashier_auth_sessions_token_hash ON public.cashier_auth_sessions(session_token_hash);
CREATE INDEX idx_cashier_auth_sessions_cashier_id ON public.cashier_auth_sessions(cashier_id);

-- RLS is enabled but no policies are created.
-- All access in the current private-app phase is via service role key (bypasses RLS).
-- Policies can be added later for multi-store/tenant isolation.
