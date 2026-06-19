type QuickAmountChipsProps = {
  amounts: number[];
  selected: number;
  onSelect: (amount: number) => void;
  formatValue: (value: number) => string;
};

export default function QuickAmountChips({
  amounts,
  selected,
  onSelect,
  formatValue,
}: QuickAmountChipsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {amounts.map((amount) => {
        const isActive = selected === amount;
        return (
          <button
            key={amount}
            type="button"
            onClick={() => onSelect(amount)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-all focus-visible:ring-2 focus-visible:ring-primary ${
              isActive
                ? "bg-primary text-on-primary shadow-sm"
                : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container"
            }`}
          >
            Rp{formatValue(amount)}
          </button>
        );
      })}
    </div>
  );
}
