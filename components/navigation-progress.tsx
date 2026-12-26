"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

/** Global navigation feedback without wrapping pages in a streaming Suspense boundary. */
export function NavigationProgress() {
  const pathname = usePathname();
  const key = pathname;
  const [active, setActive] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => { if (timer.current) clearTimeout(timer.current); const frame = window.requestAnimationFrame(() => setActive(false)); return () => window.cancelAnimationFrame(frame); }, [key]);
  useEffect(() => {
    function click(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (!target || target.target === "_blank" || target.hasAttribute("download") || target.dataset.noProgress !== undefined) return;
      const url = new URL(target.href, window.location.href);
      if (url.origin !== window.location.origin || (url.pathname === window.location.pathname && url.search === window.location.search)) return;
      setActive(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setActive(false), 3000);
    }
    document.addEventListener("click", click, true);
    return () => { document.removeEventListener("click", click, true); if (timer.current) clearTimeout(timer.current); };
  }, []);
  return active ? <div className="navigation-progress" role="status" aria-live="polite"><span aria-hidden="true"/><span className="sr-only">Loading page</span></div> : null;
}
