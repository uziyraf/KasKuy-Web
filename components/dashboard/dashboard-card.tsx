type DashboardCardProps = {
  children: React.ReactNode;
  className?: string;
};

export default function DashboardCard({
  children,
  className = "",
}: DashboardCardProps) {
  return (
    <div
      className={`min-w-0 overflow-hidden rounded-[2rem] bg-surface-container-lowest p-5 shadow-card lg:p-8 ${className}`}
    >
      {children}
    </div>
  );
}
