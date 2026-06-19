export default function Home() {
  return (
    <div className="flex flex-col flex-1 items-center justify-center min-h-screen px-6">
      <main className="flex flex-col items-center gap-8 text-center max-w-md">
        <div
          className="flex items-center justify-center w-20 h-20 rounded-full"
          style={{ backgroundColor: "var(--color-primary-container)" }}
        >
          <span
            className="text-3xl font-bold"
            style={{ color: "var(--color-on-primary-container)" }}
          >
            K
          </span>
        </div>

        <div className="flex flex-col gap-2">
          <h1
            className="text-4xl font-bold tracking-tight"
            style={{ color: "var(--color-on-surface)" }}
          >
            Kaskuy Web
          </h1>
          <p
            className="text-lg leading-relaxed"
            style={{ color: "var(--color-on-surface-variant)" }}
          >
            Aplikasi kasir, manajemen stok, keuangan, dan AI Business Advisor
            untuk toko kecil dan menengah.
          </p>
        </div>

        <span
          className="inline-flex items-center px-4 py-1.5 text-sm font-medium rounded-full"
          style={{
            backgroundColor: "var(--color-primary-container)",
            color: "var(--color-on-primary-container)",
          }}
        >
          Foundation Aktif
        </span>
      </main>
    </div>
  );
}
