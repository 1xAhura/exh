/**
 * Router-level error page: renders mapped backend/UI errors with a retry
 * affordance (retry re-renders the route tree).
 */

import { useRouteError, useNavigate, isRouteErrorResponse } from "react-router-dom";
import { ErrorState } from "@/components/common/error-state";
import { Button } from "@/components/ui/button";
import { toUserMessage } from "@/services/tauri/errors";

export function RouteErrorPage() {
  const error = useRouteError();
  const navigate = useNavigate();

  let message: string;
  if (isRouteErrorResponse(error)) {
    message =
      error.status === 404
        ? "صفحه موردنظر پیدا نشد."
        : `خطای مسیر (کد ${error.status}).`;
  } else {
    message = toUserMessage(error);
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-16">
      <ErrorState
        error={error instanceof Error ? error : new Error(message)}
        onRetry={() => navigate("/")}
      />
      <div className="mt-4 text-center">
        <Button variant="outline" onClick={() => navigate("/")}>
          بازگشت به داشبورد
        </Button>
      </div>
    </div>
  );
}
