"use client";

export function DynamicYear() {
  return <span suppressHydrationWarning>{new Date().getFullYear()}</span>;
}
