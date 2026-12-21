"use client";

import type { CSSProperties } from "react";
import { motion, useReducedMotion } from "framer-motion";

const LINE_ONE = ["The", "college", "offer", "is", "real."];
const LINE_TWO = ["The", "plan", "should", "be", "too."];
const FULL_TEXT = "The college offer is real. The plan should be too.";

function AnimatedLine({
  words,
  className,
  delay,
  reduce,
}: {
  words: string[];
  className?: string;
  delay: number;
  reduce: boolean;
}) {
  let order = 0;

  return (
    <span className={`headline-line ${className ?? ""}`}>
      {words.map((word, wordIndex) => (
        <span className="headline-word" key={`${word}-${wordIndex}`}>
          {word.split("").map((char, charIndex) => {
            const letterOrder = order;
            order += 1;
            return (
              <span
                className="headline-letter"
                key={`${char}-${charIndex}`}
                style={{ "--letter-order": letterOrder } as CSSProperties}
              >
                <motion.span
                  className="headline-letter-inner"
                  initial={
                    reduce ? false : { opacity: 0, y: 26, rotate: 5 }
                  }
                  animate={{ opacity: 1, y: 0, rotate: 0 }}
                  transition={{
                    duration: 0.62,
                    delay: delay + letterOrder * 0.032,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  {char}
                </motion.span>
              </span>
            );
          })}
        </span>
      ))}
    </span>
  );
}

export function HeroHeadline() {
  const reduce = useReducedMotion() ?? false;

  return (
    <h1 className="home-title">
      <span className="sr-only">{FULL_TEXT}</span>
      <span aria-hidden="true">
        <AnimatedLine words={LINE_ONE} delay={0.1} reduce={reduce} />
        <AnimatedLine
          words={LINE_TWO}
          className="home-title-accent"
          delay={0.32}
          reduce={reduce}
        />
      </span>
    </h1>
  );
}
