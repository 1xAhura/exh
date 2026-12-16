import { Loader2 } from "lucide-react";
import { cn } from "@/utils/cn";

export function Spinner({ className, size = 16 }: { className?: string; size?: number }) {
  return (
    <Loader2
      aria-hidden
      className={cn("animate-spin text-current", className)}
      size={size}
      strokeWidth={2.5}
    />
  );
}
