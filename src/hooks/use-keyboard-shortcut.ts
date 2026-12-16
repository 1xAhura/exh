/**
 * Global keyboard shortcut hook with desktop-appropriate combinations.
 */

import * as React from "react";

interface ShortcutOptions {
  ctrlKey?: boolean;
  altKey?: boolean;
  shiftKey?: boolean;
}

export function useKeyboardShortcut(
  key: string,
  options: ShortcutOptions,
  handler: () => void,
) {
  const handlerRef = React.useRef(handler);
  handlerRef.current = handler;

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== key.toLowerCase()) return;
      if (event.ctrlKey !== (options.ctrlKey ?? false)) return;
      if (event.altKey !== (options.altKey ?? false)) return;
      if (event.shiftKey !== (options.shiftKey ?? false)) return;
      event.preventDefault();
      handlerRef.current();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // options are static by contract; include key only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}
