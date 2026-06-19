-- Migration: Create financial infrastructure
-- Tables: financial_accounts, financial_entries, activity_logs
-- RPC: create_financial_transaction (atomic)
--
-- NOTE: store_id is UUID without FK constraint because stores table
-- does not exist yet. Proper FK will be added once stores migration
-- is created.

-- 0. Enable pgcrypto for gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. financial_accounts — master data akun kas/bank/e-wallet
CREATE TABLE public.financial_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID NOT NULL,
  name VARCHAR(255) NOT NULL,
  account_type VARCHAR(50) NOT NULL
    CHECK (account_type IN ('CASH','BANK','QRIS','E_WALLET','TOPUP_CAPITAL','OTHER')),
  initial_balance NUMERIC(18,2) NOT NULL DEFAULT 0,
  current_balance NUMERIC(18,2) NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.financial_accounts ENABLE ROW LEVEL SECURITY;

-- 2. financial_entries — immutable ledger saldo akun
CREATE TABLE public.financial_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID NOT NULL,
  account_id UUID NOT NULL REFERENCES public.financial_accounts(id),
  entry_type VARCHAR(50) NOT NULL
    CHECK (entry_type IN (
      'INCOME','EXPENSE','TRANSFER_IN','TRANSFER_OUT',
      'DEBT_PAYMENT','RECEIVABLE_PAYMENT','ADJUSTMENT','REFUND',
      'OPENING_BALANCE'
    )),
  amount NUMERIC(18,2) NOT NULL CHECK (amount > 0),
  balance_before NUMERIC(18,2) NOT NULL,
  balance_after NUMERIC(18,2) NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  category VARCHAR(100) NOT NULL DEFAULT 'Lainnya',
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by UUID NOT NULL REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.financial_entries ENABLE ROW LEVEL SECURITY;

-- 3. activity_logs — audit trail aktivitas bisnis
CREATE TABLE public.activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID NOT NULL,
  user_id UUID REFERENCES auth.users(id),
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(100) NOT NULL,
  entity_id VARCHAR(255),
  description TEXT NOT NULL,
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "authenticated_read_accounts"
  ON public.financial_accounts FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "authenticated_insert_accounts"
  ON public.financial_accounts FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "authenticated_update_accounts"
  ON public.financial_accounts FOR UPDATE
  TO authenticated
  USING (true);

CREATE POLICY "authenticated_read_entries"
  ON public.financial_entries FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "authenticated_insert_entries"
  ON public.financial_entries FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "authenticated_read_logs"
  ON public.activity_logs FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "authenticated_insert_logs"
  ON public.activity_logs FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Indexes
CREATE INDEX idx_financial_accounts_store ON public.financial_accounts(store_id);
CREATE INDEX idx_financial_entries_account_occurred
  ON public.financial_entries(account_id, occurred_at DESC);
CREATE INDEX idx_financial_entries_store_type_occurred
  ON public.financial_entries(store_id, entry_type, occurred_at DESC);
CREATE INDEX idx_activity_logs_store_created
  ON public.activity_logs(store_id, created_at DESC);

-- Seed data: default financial accounts (development)
INSERT INTO public.financial_accounts
  (id, store_id, name, account_type, initial_balance, current_balance)
VALUES
  ('00000000-0000-0000-0000-000000000001',
   '00000000-0000-0000-0000-000000000000',
   'Kas Toko', 'CASH', 0, 2500000),
  ('00000000-0000-0000-0000-000000000002',
   '00000000-0000-0000-0000-000000000000',
   'Rekening Bank', 'BANK', 0, 15000000),
  ('00000000-0000-0000-0000-000000000003',
   '00000000-0000-0000-0000-000000000000',
   'E-Wallet', 'E_WALLET', 0, 500000),
  ('00000000-0000-0000-0000-000000000004',
   '00000000-0000-0000-0000-000000000000',
   'Kas Pribadi', 'CASH', 0, 1000000)
ON CONFLICT (id) DO NOTHING;

-- RPC: create_financial_transaction (atomic)
-- Memproses pemasukan/pengeluaran secara atomik:
--   1. lock akun
--   2. validasi saldo (untuk expense)
--   3. update saldo akun
--   4. buat financial entry (ledger)
--   5. buat activity log
CREATE OR REPLACE FUNCTION public.create_financial_transaction(
  p_store_id UUID,
  p_account_id UUID,
  p_entry_type VARCHAR,
  p_amount NUMERIC,
  p_category VARCHAR,
  p_description TEXT,
  p_occurred_at TIMESTAMPTZ,
  p_created_by UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public, auth'
AS $$
DECLARE
  v_current_balance NUMERIC(18,2);
  v_new_balance NUMERIC(18,2);
  v_entry_id UUID;
  v_log_id UUID;
BEGIN
  -- Lock account row to prevent race conditions
  SELECT current_balance INTO v_current_balance
  FROM financial_accounts
  WHERE id = p_account_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'ACCOUNT_NOT_FOUND');
  END IF;

  -- Validate sufficient balance for expenses
  IF p_entry_type = 'EXPENSE' AND v_current_balance < p_amount THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'INSUFFICIENT_BALANCE',
      'balance', v_current_balance
    );
  END IF;

  -- Calculate new balance based on entry type
  IF p_entry_type IN ('INCOME','TRANSFER_IN','RECEIVABLE_PAYMENT','REFUND') THEN
    v_new_balance := v_current_balance + p_amount;
  ELSIF p_entry_type IN ('EXPENSE','TRANSFER_OUT','DEBT_PAYMENT') THEN
    v_new_balance := v_current_balance - p_amount;
  ELSE
    v_new_balance := v_current_balance;
  END IF;

  -- Update account balance
  UPDATE financial_accounts
  SET current_balance = v_new_balance, updated_at = now()
  WHERE id = p_account_id;

  -- Create financial entry (immutable ledger)
  INSERT INTO financial_entries
    (store_id, account_id, entry_type, amount,
     balance_before, balance_after, description, category,
     occurred_at, created_by)
  VALUES
    (p_store_id, p_account_id, p_entry_type, p_amount,
     v_current_balance, v_new_balance, p_description, p_category,
     p_occurred_at, p_created_by)
  RETURNING id INTO v_entry_id;

  -- Create activity log
  INSERT INTO activity_logs
    (store_id, user_id, action, entity_type, entity_id, description)
  VALUES
    (p_store_id, p_created_by,
     CASE WHEN p_entry_type = 'EXPENSE' THEN 'CREATE_EXPENSE' ELSE 'CREATE_INCOME' END,
     'financial_entry', v_entry_id::text, p_description)
  RETURNING id INTO v_log_id;

  RETURN jsonb_build_object(
    'success', true,
    'entry_id', v_entry_id,
    'log_id', v_log_id,
    'balance_before', v_current_balance,
    'balance_after', v_new_balance
  );
END;
$$;

-- RPC: create_wallet (atomic)
-- Membuat dompet baru beserta opening balance ledger:
--   1. insert financial_accounts
--   2. jika opening_balance > 0, buat financial_entry tipe OPENING_BALANCE
CREATE OR REPLACE FUNCTION public.create_wallet(
  p_store_id UUID,
  p_name VARCHAR,
  p_account_type VARCHAR,
  p_opening_balance NUMERIC,
  p_created_by UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public, auth'
AS $$
DECLARE
  v_account_id UUID;
  v_entry_id UUID;
BEGIN
  -- Check for duplicate name (case-insensitive)
  IF EXISTS (
    SELECT 1 FROM financial_accounts
    WHERE store_id = p_store_id
    AND LOWER(name) = LOWER(p_name)
    AND is_active = true
  ) THEN
    RETURN jsonb_build_object('success', false, 'error', 'DUPLICATE_NAME');
  END IF;

  -- Insert new financial account
  INSERT INTO financial_accounts
    (store_id, name, account_type, initial_balance, current_balance, is_active)
  VALUES
    (p_store_id, p_name, p_account_type, p_opening_balance, p_opening_balance, true)
  RETURNING id INTO v_account_id;

  -- Create opening balance entry if balance > 0
  IF p_opening_balance > 0 THEN
    INSERT INTO financial_entries
      (store_id, account_id, entry_type, amount,
       balance_before, balance_after, description, category,
       occurred_at, created_by)
    VALUES
      (p_store_id, v_account_id, 'OPENING_BALANCE', p_opening_balance,
       0, p_opening_balance,
       'Saldo awal dompet ' || p_name, 'Saldo Pembukaan',
       now(), p_created_by)
    RETURNING id INTO v_entry_id;
  END IF;

  -- Create activity log
  INSERT INTO activity_logs
    (store_id, user_id, action, entity_type, entity_id, description)
  VALUES
    (p_store_id, p_created_by,
     'CREATE_WALLET', 'financial_account', v_account_id::text,
     'Dompet ' || p_name || ' berhasil ditambahkan');

  RETURN jsonb_build_object(
    'success', true,
    'account_id', v_account_id,
    'entry_id', v_entry_id,
    'opening_balance', p_opening_balance
  );
END;
$$;

REVOKE EXECUTE ON FUNCTION public.create_wallet FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_wallet TO authenticated;

REVOKE EXECUTE ON FUNCTION public.create_financial_transaction FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_financial_transaction TO authenticated;
