"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { DURATION_MS, EASE_OUT } from "./split-text";

type FadeInProps = {
  /** Images, links, or any other elements. Each direct child fades in on its own. */
  children: ReactNode;
  /** Lays the children out in a row (horizontal) or a column (vertical). */
  orientation?: "horizontal" | "vertical";
  /** ms before the first child starts */
  delay?: number;
  /** ms between each child's start */
  stagger?: number;
  className?: string;
};

// Same motion as SplitText, applied to whole elements: each child fades in
// while rising 10px from below, staggered in order. The animation waits until
// the element scrolls into view, and plays once.
export default function FadeIn({
  children,
  orientation = "horizontal",
  delay = 0,
  stagger = 50,
  className = "",
}: FadeInProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = ref.current;
    if (!container) return;

    let animations: Animation[] = [];

    // Start the fade once at least 10% of the container is on screen. The
    // `delay` counts from that moment, not from page load.
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        observer.disconnect(); // play once only

        animations = Array.from(container.children, (el, i) =>
          el.animate(
            [
              { opacity: 0, transform: "translateY(10px)" },
              { opacity: 1, transform: "translateY(0)" },
            ],
            { duration: DURATION_MS, delay: delay + i * stagger, easing: EASE_OUT, fill: "both" },
          ),
        );
      },
      { threshold: 0.1 },
    );
    observer.observe(container);

    return () => {
      observer.disconnect();
      animations.forEach((a) => a.cancel());
    };
  }, [delay, stagger]);

  return (
    <div
      ref={ref}
      // Children start hidden (so they don't flash before the animation runs).
      // As flex items they're laid out as blocks, which lets inline elements
      // like <a> take the transform.
      className={`flex ${orientation === "vertical" ? "flex-col" : "flex-row"} [&>*]:opacity-0 ${className}`}
    >
      {children}
    </div>
  );
}
