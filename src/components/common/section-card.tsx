import * as React from "react";
import { cn } from "@/lib/utils";

interface SectionCardProps {
  index?: number;
  title: string;
  description?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  id?: string;
}

/**
 * Numbered form/report section: a restrained card with a small index chip.
 * Used by the contract form to give the long document-like form a clear
 * rhythm without wizard steps.
 */
export function SectionCard({
  index,
  title,
  description,
  actions,
  children,
  className,
  id,
}: SectionCardProps) {
  return (
    <section
      id={id}
      className={cn("scroll-mt-24 rounded-lg border bg-card shadow-xs", className)}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4">
        <div className="flex min-w-0 items-center gap-3">
          {index !== undefined ? (
            <span
              className="flex size-7 shrink-0 items-center justify-center rounded-md bg-accent text-sm font-bold text-accent-foreground"
              aria-hidden
            >
              {index}
            </span>
          ) : null}
          <div className="min-w-0">
            <h2 className="text-sm font-semibold">{title}</h2>
            {description ? (
              <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
            ) : null}
          </div>
        </div>
        {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
      </div>
      <div className="px-5 py-4">{children}</div>
    </section>
  );
}
