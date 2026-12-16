import { cn } from "@/utils/cn";

/**
 * Segmented control (used for the theme switcher and status filters).
 * Controlled: `value` must be one of the provided items.
 */
interface SegmentedItem<T extends string> {
  value: T;
  label: string;
  icon?: React.ComponentType<{ size?: number; strokeWidth?: number }>;
}

interface SegmentedProps<T extends string> {
  items: ReadonlyArray<SegmentedItem<T>>;
  value: T;
  onChange: (value: T) => void;
  size?: "sm" | "md";
  className?: string;
  ariaLabel?: string;
}

export function Segmented<T extends string>({ items, value, onChange, size = "md", className, ariaLabel }: SegmentedProps<T>) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={cn(
        "inline-flex items-center gap-0.5 rounded-lg border border-line bg-surface-2 p-0.5",
        className,
      )}
    >
      {items.map((item) => {
        const Icon = item.icon;
        const active = item.value === value;
        return (
          <button
            key={item.value}
            role="radio"
            aria-checked={active}
            onClick={() => onChange(item.value)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-md font-medium transition-all duration-150",
              size === "sm" ? "h-7 px-2 text-xs" : "h-8 px-2.5 text-[13px]",
              active
                ? "bg-surface text-ink shadow-card"
                : "text-ink-3 hover:text-ink-2",
            )}
          >
            {Icon && <Icon size={14} strokeWidth={active ? 2.2 : 1.8} />}
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
