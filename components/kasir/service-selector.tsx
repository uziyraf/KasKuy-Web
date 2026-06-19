import { Smartphone, QrCode, ArrowLeftRight } from "lucide-react";

export type ServiceType = "topup" | "qris" | "transfer";

type ServiceOption = {
  value: ServiceType;
  label: string;
  icon: typeof Smartphone;
};

const services: ServiceOption[] = [
  { value: "topup", label: "Top Up", icon: Smartphone },
  { value: "qris", label: "QRIS", icon: QrCode },
  { value: "transfer", label: "Transfer", icon: ArrowLeftRight },
];

type ServiceSelectorProps = {
  value: ServiceType;
  onChange: (value: ServiceType) => void;
};

export default function ServiceSelector({
  value,
  onChange,
}: ServiceSelectorProps) {
  return (
    <div className="grid grid-cols-3 gap-3">
      {services.map((service) => {
        const isActive = value === service.value;
        const Icon = service.icon;
        return (
          <button
            key={service.value}
            type="button"
            role="radio"
            aria-checked={isActive}
            aria-label={service.label}
            onClick={() => onChange(service.value)}
            className={`flex flex-col items-center gap-2 rounded-2xl p-4 text-sm font-medium transition-all focus-visible:ring-2 focus-visible:ring-primary ${
              isActive
                ? "bg-primary-container/20 text-primary ring-1 ring-primary/40"
                : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container"
            }`}
          >
            <Icon className="h-6 w-6" aria-hidden="true" />
            {service.label}
          </button>
        );
      })}
    </div>
  );
}
