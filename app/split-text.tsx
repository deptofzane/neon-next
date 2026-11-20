"use client";

import { useEffect, useRef } from "react";

type SplitTextProps = {
  text: string;
  className?: string;
  /** ms before the first character starts */
  delay?: number;
  /** ms between each character's start */
  stagger?: number;
};

// Mirrors Motion's split-text example: each piece fades in while rising 10px,
// on a no-bounce spring (approximated here with an ease-out curve), staggered.
// const DURATION_MS = 500;
export const DURATION_MS = 500;
export const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)";

export default function SplitText({ text, className, delay = 0, stagger = 50 }: SplitTextProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const chars = ref.current?.querySelectorAll<HTMLSpanElement>("[data-char]");
    if (!chars) return;

    const animations = Array.from(chars, (el, i) =>
      el.animate(
        [
          { opacity: 0, transform: "translateY(10px)" },
          { opacity: 1, transform: "translateY(0)" },
        ],
        { duration: DURATION_MS, delay: delay + i * stagger, easing: EASE_OUT, fill: "both" },
      ),
    );

    return () => animations.forEach((a) => a.cancel());
  }, [delay, stagger]);

  return (
    <div ref={ref} className={className} aria-label={text}>
      {Array.from(text, (char, i) => (
        <span
          key={i}
          data-char
          aria-hidden
          className="inline-block whitespace-pre"
          // Start hidden so the text doesn't flash before the animation begins.
          style={{ opacity: 0 }}
        >
          {char}
        </span>
      ))}
    </div>
  );
}
