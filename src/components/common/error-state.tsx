import * as React from "react";
import { RotateCw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { technicalDetail, toUserMessage } from "@/services/tauri/errors";

interface ErrorStateProps {
  error: unknown;
  onRetry?: () => void;
  /** Optional extra explanation shown under the mapped message. */
  hint?: string;
}

/**
 * Consistent error presentation for failed backend calls.
 * Users see a mapped Persian message; the technical detail stays reachable
 * for debugging but is visually secondary.
 */
export function ErrorState({ error, onRetry, hint }: ErrorStateProps) {
  const [showDetail, setShowDetail] = React.useState(false);
  const message = toUserMessage(error);
  const detail = technicalDetail(error);

  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-3 rounded-lg border border-destructive/30 bg-destructive/5 px-6 py-10 text-center"
    >
      <div className="flex size-11 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <TriangleAlert className="size-5" aria-hidden />
      </div>
      <div className="space-y-1">
        <p className="font-semibold text-destructive">عملیات ناموفق بود</p>
        <p className="mx-auto max-w-md text-sm text-muted-foreground">{message}</p>
        {hint ? (
          <p className="mx-auto max-w-md text-xs text-muted-foreground">{hint}</p>
        ) : null}
      </div>
      <div className="flex items-center gap-2">
        {onRetry ? (
          <Button variant="outline" size="sm" onClick={onRetry}>
            <RotateCw className="size-3.5" aria-hidden />
            تلاش دوباره
          </Button>
        ) : null}
        {detail ? (
          <Button variant="link" size="sm" onClick={() => setShowDetail((v) => !v)}>
            {showDetail ? "پنهان‌کردن جزئیات فنی" : "نمایش جزئیات فنی"}
          </Button>
        ) : null}
      </div>
      {showDetail && detail ? (
        <pre
          dir="ltr"
          className="max-w-full overflow-x-auto rounded-md bg-muted p-3 text-start text-[11px] leading-relaxed text-muted-foreground"
        >
          {detail}
        </pre>
      ) : null}
    </div>
  );
}
