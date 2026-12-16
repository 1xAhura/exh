import * as React from "react";
import { TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

/**
 * Top-level crash guard. Route-specific failures are handled by the router
 * error element; this boundary is the last line of defense for render errors.
 */
export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error): void {
    console.error("Unhandled render error:", error);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-dvh items-center justify-center p-6">
          <div className="w-full max-w-lg space-y-4 rounded-lg border bg-card p-6 text-center shadow-sm">
            <div className="mx-auto flex size-11 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <TriangleAlert className="size-5" aria-hidden />
            </div>
            <h1 className="text-lg font-semibold">خطای غیرمنتظره در برنامه</h1>
            <p className="text-sm text-muted-foreground">
              مشکلی در نمایش این بخش به وجود آمد. می‌توانید صفحه را بازآوری کنید؛
              در صورت تکرار، جزئیات فنی زیر برای توسعه‌دهنده مفید است.
            </p>
            <pre
              dir="ltr"
              className="max-h-40 overflow-auto rounded-md bg-muted p-3 text-start text-[11px] text-muted-foreground"
            >
              {this.state.error.message}
            </pre>
            <Button onClick={() => window.location.reload()}>بازآوری برنامه</Button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
