import * as React from "react";
import { cn } from "@/lib/utils";

interface StatTileProps {
  label: string;
  value: string;
  hint?: string;
  tone?: "default" | "success" | "warning" | "destructive";
  icon?: React.ReactNode;
}

/** Compact KPI tile for the dashboard. Values are preformatted Persian text. */
export function StatTile({ label, value, hint, tone = "default", icon }: StatTileProps) {
  return (
    <div
      className={cn(
        "rounded-lg border bg-card p-4 shadow-xs",
        tone === "success" && "border-success/30",
        tone === "warning" && "border-warning/30",
        tone === "destructive" && "border-destructive/30",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-muted-foreground">{label}</span>
        {icon ? <span className="text-muted-foreground [&_svg]:size-4">{icon}</span> : null}
      </div>
      <p
        className={cn(
          "tabular mt-2 text-2xl font-bold leading-none",
          tone === "success" && "text-success",
          tone === "warning" && "text-warning",
          tone === "destructive" && "text-destructive",
        )}
      >
        {value}
      </p>
      {hint ? <p className="mt-2 text-[11px] text-muted-foreground">{hint}</p> : null}
    </div>
  );
}
