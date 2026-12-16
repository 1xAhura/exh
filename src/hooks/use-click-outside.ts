import { useEffect } from "react";

/** Runs the handler when a pointer press happens outside all given elements. */
export function useClickOutside(
  refs: Array<React.RefObject<HTMLElement | null>>,
  handler: () => void,
  active = true,
): void {
  useEffect(() => {
    if (!active) return;
    const listener = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      const inside = refs.some((ref) => ref.current?.contains(target));
      if (!inside) handler();
    };
    document.addEventListener("pointerdown", listener, true);
    return () => document.removeEventListener("pointerdown", listener, true);
  }, [refs, handler, active]);
}
