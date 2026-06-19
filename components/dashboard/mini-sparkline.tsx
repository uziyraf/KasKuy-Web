type MiniSparklineProps = {
  values: number[];
  label: string;
};

export default function MiniSparkline({ values, label }: MiniSparklineProps) {
  if (values.length < 2) return null;

  const width = 160;
  const height = 40;
  const padding = 2;

  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = max - min || 1;

  const points = values.map((v, i) => {
    const x =
      padding + (i / (values.length - 1)) * (width - padding * 2);
    const y =
      height -
      padding -
      ((v - min) / range) * (height - padding * 2);
    return `${x},${y}`;
  });

  const d = `M${points.join(" L")}`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-10 w-full"
      role="img"
      aria-label={label}
    >
      <path
        d={d}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
