/**
 * Static reference panel with the nine standard clauses of the dealership's
 * vehicle purchase agreement (see lib/constants/contract-conditions.ts).
 * This is informational content — the backend has no fields to persist
 * per-contract conditions, and the panel says so explicitly.
 */

import { ScrollText } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { InfoAlert } from "@/components/common/info-alert";
import {
  CONTRACT_CONDITIONS,
  CONTRACT_CONDITIONS_NOTE,
} from "@/lib/constants/contract-conditions";
import { toPersianDigits } from "@/lib/formatters/digits";

export function ContractConditionsCard({ className }: { className?: string }) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ScrollText className="size-4 text-primary" aria-hidden />
          شرایط عمومی قرارداد
        </CardTitle>
        <CardDescription>
          بندهای استاندارد فرم کاغذی بنگاه — برای مراجعه هنگام ثبت و کنترل
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <ol className="space-y-2.5">
          {CONTRACT_CONDITIONS.map((condition) => (
            <li key={condition.index} className="flex items-start gap-2.5">
              <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded bg-muted text-[11px] font-bold text-muted-foreground">
                {toPersianDigits(condition.index)}
              </span>
              <p className="text-sm leading-relaxed">{condition.text}</p>
            </li>
          ))}
        </ol>
        <InfoAlert>{CONTRACT_CONDITIONS_NOTE}</InfoAlert>
      </CardContent>
    </Card>
  );
}
