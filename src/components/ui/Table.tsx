import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

/**
 * Table primitives. Tables live inside an overflow container so wide tables
 * scroll inside their card instead of stretching the page.
 */
export function TableWrap({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("overflow-x-auto", className)}>{children}</div>;
}

interface TableProps {
  className?: string;
  children: ReactNode;
}

export function Table({ className, children }: TableProps) {
  return (
    <table className={cn("w-full border-collapse text-sm", className)}>{children}</table>
  );
}

export function THead({ children }: { children: ReactNode }) {
  return <thead className="bg-surface-2 text-xs text-ink-3">{children}</thead>;
}

export function TBody({ children }: { children: ReactNode }) {
  return <tbody>{children}</tbody>;
}

interface RowProps {
  className?: string;
  children: ReactNode;
  onClick?: () => void;
  title?: string;
}

export function TR({ className, children, onClick, title }: RowProps) {
  return (
    <tr
      onClick={onClick}
      title={title}
      className={cn(
        "border-b border-line last:border-b-0",
        onClick && "cursor-pointer transition-colors hover:bg-surface-2/70",
        className,
      )}
    >
      {children}
    </tr>
  );
}

interface CellProps {
  className?: string;
  children: ReactNode;
  align?: "start" | "center" | "end";
  colSpan?: number;
}

function alignClass(align: CellProps["align"]): string {
  if (align === "center") return "text-center";
  if (align === "end") return "text-end";
  return "text-start";
}

export function TH({ className, children, align, colSpan }: CellProps) {
  return <th colSpan={colSpan} className={cn("px-4 py-2.5 font-medium whitespace-nowrap", alignClass(align), className)}>{children}</th>;
}

export function TD({ className, children, align, colSpan }: CellProps) {
  return <td colSpan={colSpan} className={cn("px-4 py-3 text-ink-2", alignClass(align), className)}>{children}</td>;
}

/** Loading placeholder rows used while queries resolve. */
export function TableSkeleton({ rows = 4, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <TBody>
      {Array.from({ length: rows }).map((_, r) => (
        <TR key={r}>
          {Array.from({ length: cols }).map((__, c) => (
            <TD key={c}>
              <div className="h-3.5 animate-pulse rounded bg-surface-2" style={{ width: `${55 + ((r * 13 + c * 29) % 40)}%` }} />
            </TD>
          ))}
        </TR>
      ))}
    </TBody>
  );
}
