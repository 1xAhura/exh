import * as React from "react";
import { ChevronLeft, Home } from "lucide-react";

interface BreadcrumbsProps {
  items: string[];
}

/** RTL breadcrumb trail: separators point left (the forward direction). */
export function Breadcrumbs({ items }: BreadcrumbsProps) {
  return (
    <nav aria-label="مسیر صفحه" className="flex items-center gap-1 text-xs text-muted-foreground">
      <Home className="size-3.5 shrink-0" aria-hidden />
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <React.Fragment key={`${item}-${index}`}>
            <ChevronLeft className="size-3.5 shrink-0 opacity-60" aria-hidden />
            <span
              className={
                isLast ? "font-medium text-foreground" : undefined
              }
              aria-current={isLast ? "page" : undefined}
            >
              {item}
            </span>
          </React.Fragment>
        );
      })}
    </nav>
  );
}
