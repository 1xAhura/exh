import * as React from "react";

/**
 * Clipboard helper with copied-state feedback.
 * navigator.clipboard is available in the Tauri WebView and modern browsers.
 */
export function useCopyToClipboard(timeoutMs = 1600) {
  const [copied, setCopied] = React.useState(false);
  const timerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const copy = React.useCallback(
    async (value: string) => {
      try {
        await navigator.clipboard.writeText(value);
        setCopied(true);
        if (timerRef.current !== null) window.clearTimeout(timerRef.current);
        timerRef.current = window.setTimeout(() => setCopied(false), timeoutMs);
      } catch {
        // Clipboard permission denied — fail silently, the value stays visible.
        setCopied(false);
      }
    },
    [timeoutMs],
  );

  return { copied, copy };
}
