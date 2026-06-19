import { type LucideIcon } from "lucide-react";
import { formatCurrency } from "@/lib/formatters/currency";

type ActivityItemData = {
  id: string;
  title: string;
  time: string;
  value?: number;
  valueLabel?: string;
  valueType: "income" | "expense" | "neutral";
  icon: LucideIcon;
};

type ActivityListProps = {
  items: ActivityItemData[];
};

export default function ActivityList({ items }: ActivityListProps) {
  return (
    <div className="space-y-0">
      {items.map((item, index) => (
        <div key={item.id}>
          {index > 0 && (
            <div className="border-t border-outline-variant/20" />
          )}
          <div className="flex items-center gap-4 py-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface-container-low">
              <item.icon
                className="h-4 w-4 text-on-surface-variant"
                aria-hidden="true"
              />
            </div>
            <div className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-on-surface">
                {item.title}
              </span>
              <span className="block text-xs text-on-surface-variant">
                {item.time}
              </span>
            </div>
            <div className="shrink-0 text-right">
              {item.valueType === "income" && item.value !== undefined && (
                <span className="text-sm font-semibold text-tertiary">
                  +{formatCurrency(item.value)}
                </span>
              )}
              {item.valueType === "expense" && item.value !== undefined && (
                <span className="text-sm font-semibold text-error">
                  -{formatCurrency(item.value)}
                </span>
              )}
              {item.valueType === "neutral" && item.valueLabel && (
                <span className="text-sm font-medium text-on-surface-variant">
                  {item.valueLabel}
                </span>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
