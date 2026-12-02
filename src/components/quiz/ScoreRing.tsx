"use client";

import { gsap } from "gsap";
import { useEffect, useRef } from "react";

const R = 70;
const C = 2 * Math.PI * R;

export function ScoreRing({ score, total, passed }: { score: number; total: number; passed: boolean }) {
  const fg = useRef<SVGCircleElement>(null);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = gsap.to(fg.current, { strokeDashoffset: C * (1 - score / total), duration: reduce ? 0 : 1.4, ease: "power3.out", delay: 0.2 });
    return () => { t.kill(); };
  }, [score, total]);
  return (
    <div className={`qz-score${passed ? " pass" : ""}`}>
      <svg viewBox="0 0 168 168" aria-hidden="true">
        <circle className="bg" cx="84" cy="84" r={R} />
        <circle className="fg" cx="84" cy="84" r={R} ref={fg} strokeDasharray={C} strokeDashoffset={C} />
      </svg>
      <div className="qz-score-n">
        <div><b>{score}</b><span>out of {total}</span></div>
      </div>
    </div>
  );
}
