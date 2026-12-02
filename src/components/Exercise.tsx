"use client";

import { gsap } from "gsap";
import { useRef, useState, type ReactNode } from "react";
import type { Level } from "@/lib/content/schema";

interface ExerciseProps {
  n: number;
  title: string;
  level: Level;
  question: ReactNode;
  starter?: string;
  hint: ReactNode;
  /** Server-rendered code block with the answer. */
  solution: ReactNode;
}

export function Exercise({ n, title, level, question, starter, hint, solution }: ExerciseProps) {
  const [shown, setShown] = useState({ hint: false, answer: false });
  const hintRef = useRef<HTMLDivElement>(null);
  const answerRef = useRef<HTMLDivElement>(null);

  const toggle = (which: "hint" | "answer") => {
    const next = !shown[which];
    setShown((s) => ({ ...s, [which]: next }));
    if (next && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      requestAnimationFrame(() => {
        const box = (which === "hint" ? hintRef : answerRef).current;
        if (box) gsap.from(box, { opacity: 0, y: -6, duration: 0.3 });
      });
    }
  };

  return (
    <div className="exercise">
      <div className="exercise-top">
        <h4>{n}. {title}</h4>
        <span className={`lvl lvl-${level}`}>{level}</span>
      </div>
      {question}
      <textarea
        className="ex-scratch"
        spellCheck={false}
        aria-label={`Your answer for exercise ${n}`}
        placeholder="Write your attempt here (it is not saved)"
        defaultValue={starter ?? ""}
      />
      <div className="ex-actions">
        {(["hint", "answer"] as const).map((w) => (
          <button key={w} type="button" className="btn btn-quiet btn-sm" aria-expanded={shown[w]} onClick={() => toggle(w)}>
            {shown[w] ? "Hide" : "Show"} {w}
          </button>
        ))}
      </div>
      <div className="ex-reveal" ref={hintRef} hidden={!shown.hint}>
        <div className="ex-hint">{hint}</div>
      </div>
      <div className="ex-reveal" ref={answerRef} hidden={!shown.answer}>
        {solution}
      </div>
    </div>
  );
}
