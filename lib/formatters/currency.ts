export function formatCurrency(value: number): string {
  if (!Number.isFinite(value)) return "Rp 0";
  const sign = value < 0 ? "-" : "";
  const abs = Math.round(Math.abs(value));
  const formatted = abs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${sign}Rp ${formatted}`;
}

function formatIntegerId(value: number): string {
  return Math.trunc(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export function formatCompactCurrency(value: number): string {
  if (!Number.isFinite(value)) return "Rp 0";

  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "";

  const units = [
    { limit: 1_000_000_000_000, divisor: 1_000_000_000_000, suffix: "tr" },
    { limit: 1_000_000_000, divisor: 1_000_000_000, suffix: "M" },
    { limit: 1_000_000, divisor: 1_000_000, suffix: "jt" },
    { limit: 1_000, divisor: 1_000, suffix: "rb" },
  ];

  const unit = units.find((u) => abs >= u.limit);

  if (!unit) {
    return `${sign}Rp ${formatIntegerId(abs)}`;
  }

  const scaled = abs / unit.divisor;
  const rounded = Math.round(scaled * 10) / 10;
  const formatted = Number.isInteger(rounded)
    ? rounded.toFixed(0)
    : rounded.toFixed(1).replace(".", ",");

  return `${sign}Rp ${formatted} ${unit.suffix}`;
}
