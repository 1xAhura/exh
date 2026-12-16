import { Search } from "lucide-react";
import type { InputHTMLAttributes } from "react";
import { cn } from "@/utils/cn";
import { Input } from "./input";

/** Search box with a leading icon; works for client-side filtering. */
export function SearchInput({ className, ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className={cn("relative", className)}>
      <Search size={15} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-ink-3" />
      <Input className="ps-9" {...rest} />
    </div>
  );
}
