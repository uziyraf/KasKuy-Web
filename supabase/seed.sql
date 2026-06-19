-- Kaskuy Web — Development Seed
-- Cashier development account
-- code: KASIR01, name: Kasir Utama, pin: 123456
-- PIN hash was generated with Node.js crypto.scrypt (N=16384, r=8, p=1)
INSERT INTO public.cashier_accounts (code, name, pin_hash, is_active)
VALUES (
  'KASIR01',
  'Kasir Utama',
  'scrypt:16384:8:1:5894f6ed50726a1490e7d392a8840b4f:344617612c5732cc921b6030a1dae9e226262b03f823cc6b61fa342033027c35',
  true
)
ON CONFLICT (code) DO NOTHING;
