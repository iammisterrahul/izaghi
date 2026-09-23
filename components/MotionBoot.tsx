"use client";

import { useEffect } from "react";

/** Loads the motion engine after hydration, only when the motion layout is enabled. */
export function MotionBoot() {
  useEffect(() => {
    if (!document.documentElement.classList.contains("motion")) return;
    let dispose: (() => void) | undefined;
    let cancelled = false;
    // Boot after first paint + idle: the CSS preloader already covers this moment,
    // and it keeps the heavy scene setup off the critical rendering path.
    const boot = () =>
      import("@/lib/motion").then(({ init }) => {
        if (!cancelled) dispose = init();
      });
    const ric = "requestIdleCallback" in window ? window.requestIdleCallback : undefined;
    const id = ric ? ric(boot, { timeout: 600 }) : window.setTimeout(boot, 120);
    return () => {
      cancelled = true;
      if (ric) window.cancelIdleCallback(id);
      else window.clearTimeout(id);
      dispose?.();
    };
  }, []);
  return null;
}
