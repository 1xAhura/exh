import * as DropdownPrimitive from "@radix-ui/react-dropdown-menu";
import { cn } from "@/utils/cn";

export const DropdownMenu = DropdownPrimitive.Root;
export const DropdownTrigger = DropdownPrimitive.Trigger;

interface DropdownContentProps {
  align?: "start" | "center" | "end";
  className?: string;
  children: React.ReactNode;
}

export function DropdownContent({ align = "start", className, children }: DropdownContentProps) {
  return (
    <DropdownPrimitive.Portal>
      <DropdownPrimitive.Content
        align={align}
        sideOffset={6}
        className={cn(
          "z-50 min-w-[180px] overflow-hidden rounded-xl border border-line bg-surface p-1 shadow-pop",
          "animate-pop-in focus:outline-none",
          className,
        )}
      >
        {children}
      </DropdownPrimitive.Content>
    </DropdownPrimitive.Portal>
  );
}

interface DropdownItemProps extends DropdownPrimitive.DropdownMenuItemProps {
  tone?: "default" | "danger";
  children: React.ReactNode;
}

export function DropdownItem({ tone = "default", className, children, ...rest }: DropdownItemProps) {
  return (
    <DropdownPrimitive.Item
      className={cn(
        "flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-[13px] outline-none transition-colors",
        "data-[highlighted]:bg-surface-2",
        tone === "danger" ? "text-danger data-[highlighted]:bg-danger-soft" : "text-ink",
        className,
      )}
      {...rest}
    >
      {children}
    </DropdownPrimitive.Item>
  );
}

export function DropdownLabel({ children }: { children: React.ReactNode }) {
  return (
    <DropdownPrimitive.Label className="px-2.5 pt-1.5 pb-1 text-[11px] font-medium text-ink-3">
      {children}
    </DropdownPrimitive.Label>
  );
}

export function DropdownSeparator() {
  return <DropdownPrimitive.Separator className="my-1 h-px bg-line" />;
}
