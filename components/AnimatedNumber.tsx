"use client";

import { useEffect, useState } from "react";
import { animate, useReducedMotion } from "framer-motion";

export function AnimatedNumber({
  value,
  format = (number) => Math.round(number).toLocaleString("en-US"),
  prefix = "",
  suffix = "",
  duration = 0.8,
  className,
  fallback = "Not available",
}: {
  value: number | null | undefined;
  format?: (value: number) => string;
  prefix?: string;
  suffix?: string;
  duration?: number;
  className?: string;
  fallback?: string;
}) {
  const reduce = useReducedMotion();
  const [display, setDisplay] = useState<number | null>(
    typeof value === "number" && Number.isFinite(value) ? (reduce ? value : 0) : null,
  );

  useEffect(() => {
    if (typeof value !== "number" || !Number.isFinite(value)) {
      setDisplay(null);
      return;
    }
    if (reduce) {
      setDisplay(value);
      return;
    }
    const controls = animate(0, value, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => setDisplay(latest),
    });
    return () => controls.stop();
  }, [value, duration, reduce]);

  if (display === null) return <span className={className}>{fallback}</span>;
  return (
    <span className={className}>
      {prefix}
      {format(display)}
      {suffix}
    </span>
  );
}
