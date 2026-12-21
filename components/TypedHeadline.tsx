"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

const LINE_ONE = "The college offer is real.";
const LINE_TWO = "The plan should be too.";
const FULL_TEXT = `${LINE_ONE} ${LINE_TWO}`;

export function TypedHeadline() {
  const reduce = useReducedMotion();
  const [typed, setTyped] = useState(reduce ? FULL_TEXT : "");

  useEffect(() => {
    if (reduce) {
      setTyped(FULL_TEXT);
      return;
    }
    let index = 0;
    let interval: number | undefined;
    const start = window.setTimeout(() => {
      interval = window.setInterval(() => {
        index += 1;
        setTyped(FULL_TEXT.slice(0, index));
        if (index >= FULL_TEXT.length && interval) {
          window.clearInterval(interval);
        }
      }, 56);
    }, 280);
    return () => {
      window.clearTimeout(start);
      if (interval) window.clearInterval(interval);
    };
  }, [reduce]);

  const firstLine = typed.slice(0, Math.min(typed.length, LINE_ONE.length));
  const secondLine =
    typed.length > LINE_ONE.length
      ? typed.slice(LINE_ONE.length).trimStart()
      : "";

  return (
    <h1 className="home-title">
      <span className="sr-only">{FULL_TEXT}</span>
      <span aria-hidden="true">
        {firstLine}
        {secondLine ? (
          <>
            <br />
            <span className="home-title-accent">{secondLine}</span>
          </>
        ) : null}
      </span>
    </h1>
  );
}
