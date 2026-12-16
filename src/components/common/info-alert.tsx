import * as React from "react";
import { Info } from "lucide-react";
import { cn } from "@/lib/utils";

/** Dismissible-by-design informational note (kept simple, non-dismissing). */
export function InfoAlert({
  children,
  className,
  tone = "info",
}: {
  children: React.ReactNode;
  className?: string;
  tone?: "info" | "warning";
}) {
  return (
    <div
      role="note"
      className={cn(
        "flex items-start gap-2 rounded-md border px-3 py-2.5 text-xs leading-relaxed",
        tone === "info" && "border-primary/25 bg-primary/5 text-foreground",
        tone === "warning" && "border-warning/35 bg-warning/10 text-foreground",
        className,
      )}
    >
      <Info
        className={cn(
          "mt-0.5 size-3.5 shrink-0",
          tone === "info" ? "text-primary" : "text-warning",
        )}
        aria-hidden
      />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
