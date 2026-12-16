/**
 * Sticky top bar: breadcrumb trail on the start side, global quick actions on
 * the end side (new contract stays one click away everywhere).
 */

import { useNavigate } from "react-router-dom";
import { useMatches } from "react-router-dom";
import { Plus } from "lucide-react";
import { Breadcrumbs } from "@/components/common/breadcrumbs";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function AppHeader() {
  const navigate = useNavigate();
  const matches = useMatches();
  const crumbs = matches
    .map((match) => {
      const handle = match.handle as { crumb?: string } | undefined;
      return handle?.crumb;
    })
    .filter((crumb): crumb is string => typeof crumb === "string");

  return (
    <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-3 border-b bg-background/85 px-4 backdrop-blur md:px-6">
      <div className="min-w-0">
        <Breadcrumbs items={crumbs} />
      </div>
      <div className="flex items-center gap-2">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button size="sm" onClick={() => navigate("/contracts/new")}>
              <Plus className="size-4" aria-hidden />
              قرارداد جدید
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            میان‌بر: Ctrl + Alt + N
          </TooltipContent>
        </Tooltip>
      </div>
    </header>
  );
}
