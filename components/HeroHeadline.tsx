"use client";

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
  return (
    <span className={`headline-line ${className ?? ""}`}>
      {words.map((word, index) => (
        <span className="headline-word-mask" key={`${word}-${index}`}>
          <motion.span
            className="headline-word"
            initial={reduce ? false : { y: "112%", opacity: 0 }}
            animate={{ y: "0%", opacity: 1 }}
            transition={{
              duration: 0.72,
              delay: delay + index * 0.075,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {word}
          </motion.span>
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
        <AnimatedLine words={LINE_ONE} delay={0.12} reduce={reduce} />
        <AnimatedLine
          words={LINE_TWO}
          className="home-title-accent"
          delay={0.36}
          reduce={reduce}
        />
      </span>
    </h1>
  );
}
