"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

interface LazySectionProps {
  children: ReactNode;
  /** Minimum height placeholder before the section enters the near-viewport zone. */
  minHeight?: string;
  /** Pre-load distance before entering the viewport so transitions feel instant. */
  rootMargin?: string;
}

/**
 * Defers mounting heavy below-the-fold sections (e.g. 3D WebGL / animated canvases)
 * until the visitor scrolls near them, keeping initial page load fast and responsive.
 */
export function LazySection({
  children,
  minHeight = "360px",
  rootMargin = "350px 0px",
}: LazySectionProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [shouldRender, setShouldRender] = useState(false);

  useEffect(() => {
    if (shouldRender) return;
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setShouldRender(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldRender(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [rootMargin, shouldRender]);

  if (shouldRender) {
    return <>{children}</>;
  }

  return (
    <div
      ref={containerRef}
      style={{ minHeight }}
      className="w-full"
      aria-hidden="true"
    />
  );
}
