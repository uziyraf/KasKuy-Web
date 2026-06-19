// Placeholder — akan diganti oleh generated types dari Supabase.
// Setelah migration tersedia dan Supabase lokal berjalan, jalankan:
//   npx supabase gen types typescript --local > types/database.types.ts
//
// Database TypeScript definitions untuk Supabase.
// Saat ini masih placeholder karena schema database belum dibuat.
// Setelah digenerate, file ini akan berisi tipe untuk:
//   - public.Tables
//   - public.Views
//   - public.Functions
//   - public.Enums

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: Record<string, never>;
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
};
