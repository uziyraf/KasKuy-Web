# Routes — KasKuy-Web

This document is the current route source of truth for the private/personal POS phase.

## Current active routes

| Route | Purpose | Auth requirement | Notes |
|---|---|---|---|---|
| `/login` | Simple cashier login page | Public | Cashier enters code/username and PIN. |
| `/logout` | Logout and clear session | Any | Revokes session token, clears cookie, redirects to `/login`. |
| `/dashboard` | Main dashboard overview | Cashier session required | Protected route. |
| `/kasir` | Cashier/POS workspace | Cashier session required | Protected route. |
| `/manajemen-toko` | Store management area | Cashier session required | Protected route. |
| `/manajemen-toko/aset-barang` | Product/assets inventory UI | Cashier session required | Protected route. |
| `/keuangan` | Finance/wallet area | Cashier session required | Protected route. |
| `/wawasan-ai` | AI insight area | Cashier session required | Protected route. |
| `/pengaturan` | Settings area | Cashier session required | Protected route. |

## Route protection rule

For the current phase:

- missing cashier session → redirect to `/login`;
- valid cashier session → allow protected route;
- logout should clear the cashier session cookie and return to `/login`.

## Outdated or future-only route names

These names appear in older docs and should not be treated as current route names unless they exist in the app or are explicitly requested later:

| Old/future route | Current equivalent or status |
|---|---|
| `/inventory` | Use `/manajemen-toko` or `/manajemen-toko/aset-barang`. |
| `/ai-advisor` | Use `/wawasan-ai`. |
| `/laporan` | Future reports route; not current source of truth. |
| `/onboarding` | Future multi-store/Supabase Auth route; not current priority. |
| `/register` | Not allowed in current private-app auth direction. |
| `/forgot-password` | Future Supabase Auth feature; not current priority. |
