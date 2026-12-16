import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

/** Standard page header: title, optional description and an actions slot. */
interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: ReactNode;
  className?: string;
}

export function PageHeader({ title, description, actions, className }: PageHeaderProps) {
  return (
    <div className={cn("mb-5 flex items-start justify-between gap-4", className)}>
      <div>
        <h1 className="text-lg font-bold text-ink">{title}</h1>
        {description && <p className="mt-1 text-[13px] leading-6 text-ink-3">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  );
}
