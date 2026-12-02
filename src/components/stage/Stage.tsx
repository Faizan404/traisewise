"use client";

import { useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import type { Scenario } from "@/lib/content/schema";
import { highlightPython } from "@/lib/highlight";
import { CANVAS } from "@/lib/stage/model";
import { StageEngine, type StageState } from "@/lib/stage/engine";

interface StageProps {
  scenarios: Scenario[];
  /** Show tabs and playback controls. Off for the decorative hero. */
  controls?: boolean;
  autoplay?: boolean;
  loop?: boolean;
  interval?: number;
  compact?: boolean;
  viewBox?: string;
}

const Icon = {
  reset: <path d="M4 10a6 6 0 1 0 2-4.5M4 3v3.5h3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />,
  prev: <path d="M12.5 4.5 7 10l5.5 5.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />,
  next: <path d="M7.5 4.5 13 10l-5.5 5.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />,
  play: <path d="M6.5 4.5v11l9-5.5z" fill="currentColor" />,
  pause: <path d="M6 4.5h2.8v11H6zM11.2 4.5H14v11h-2.8z" fill="currentColor" />,
};

export function Stage({ scenarios, controls = true, autoplay = false, loop = false, interval = 2100, compact = false, viewBox }: StageProps) {
  const markerId = `ah${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const [active, setActive] = useState(0);
  const [state, setState] = useState<StageState>({ step: 0, total: scenarios[0]?.steps.length ?? 0, playing: false });
  const engine = useRef<StageEngine | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const framesRef = useRef<SVGGElement>(null);
  const linksRef = useRef<SVGGElement>(null);
  const nodesRef = useRef<SVGGElement>(null);
  const codeRef = useRef<HTMLDivElement>(null);
  const linesRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLParagraphElement>(null);
  const outputRef = useRef<HTMLPreElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);

  const scenario = scenarios[active];
  const codeLines = useMemo(() => scenario.code.replace(/\n$/, "").split("\n").map((l) => highlightPython(l) || " "), [scenario]);

  // Create the engine once. A layout effect, so it exists before the load effect below runs.
  useLayoutEffect(() => {
    engine.current = new StageEngine(
      {
        svg: svgRef.current!, frames: framesRef.current!, links: linksRef.current!, nodes: nodesRef.current!,
        code: codeRef.current!, lines: linesRef.current!, bar: barRef.current!,
        caption: captionRef.current!, output: outputRef.current!, fill: fillRef.current,
      },
      { loop, interval, markerId },
      setState,
    );
    return () => {
      engine.current?.destroy();
      engine.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Load the active scenario after its code lines are in the DOM.
  useLayoutEffect(() => {
    const e = engine.current;
    if (!e) return;
    e.load(scenario);
    if (autoplay) e.play();
  }, [scenario, autoplay]);

  /** Run a command on the engine (event handlers only). */
  const run = (fn: (e: StageEngine) => void) => {
    if (engine.current) fn(engine.current);
  };

  const onKey = (ev: KeyboardEvent) => {
    if (!controls || (ev.target as HTMLElement).closest("input,textarea")) return;
    if (ev.key === "ArrowRight") { ev.preventDefault(); run((e) => { e.pause(); e.next(); }); }
    if (ev.key === "ArrowLeft") { ev.preventDefault(); run((e) => { e.pause(); e.prev(); }); }
  };

  return (
    <div ref={rootRef} className={`stage${compact ? " stage--compact" : ""}${state.playing ? " is-playing" : ""}`} tabIndex={-1} onKeyDown={onKey}>
      {controls && (
        <div className="stage-tabs" role={scenarios.length > 1 ? "tablist" : undefined} aria-label="Scenarios">
          {scenarios.length > 1 ? (
            scenarios.map((s, i) => (
              <button key={s.name} role="tab" type="button" className="stage-tab" aria-selected={i === active} onClick={() => setActive(i)}>
                {s.name}
              </button>
            ))
          ) : (
            <span className="stage-tab is-solo">{scenario.name}</span>
          )}
        </div>
      )}
      <div className="stage-body">
        <div className="stage-left">
          <div className="stage-code" ref={codeRef}>
            <div className="stage-hl" ref={barRef} />
            <div className="stage-lines" ref={linesRef}>
              {codeLines.map((html, n) => (
                <div className="sl" key={`${active}-${n}`}>
                  <span className="sl-n">{n + 1}</span>
                  <code dangerouslySetInnerHTML={{ __html: html }} />
                </div>
              ))}
            </div>
          </div>
          <div className="stage-out" aria-label="Program output">
            <div className="stage-out-title">Output</div>
            <pre className="stage-out-text" ref={outputRef} />
          </div>
        </div>
        <div className="stage-right">
          <svg className="stage-svg" ref={svgRef} viewBox={viewBox ?? `0 0 ${CANVAS.w} ${CANVAS.h}`} role="img" aria-label="Visualization">
            <defs>
              <marker id={markerId} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0,0 L10,5 L0,10 z" className="ah" />
              </marker>
              <marker id={`${markerId}-hl`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0,0 L10,5 L0,10 z" className="ah ah-hl" />
              </marker>
            </defs>
            <g ref={framesRef} />
            <g ref={linksRef} />
            <g ref={nodesRef} />
          </svg>
          <p className="stage-caption" aria-live="polite" ref={captionRef} />
        </div>
      </div>
      {controls && (
        <div className="stage-controls">
          <button type="button" className="sc-btn" aria-label="Restart" onClick={() => run((e) => { e.pause(); e.go(0); })}>
            <svg viewBox="0 0 20 20">{Icon.reset}</svg>
          </button>
          <button type="button" className="sc-btn" aria-label="Previous step" onClick={() => run((e) => { e.pause(); e.prev(); })}>
            <svg viewBox="0 0 20 20">{Icon.prev}</svg>
          </button>
          <button type="button" className="sc-btn sc-play" aria-label={state.playing ? "Pause" : "Play"} onClick={() => run((e) => (e.playing ? e.pause() : e.play()))}>
            <svg className="i-play" viewBox="0 0 20 20">{Icon.play}</svg>
            <svg className="i-pause" viewBox="0 0 20 20">{Icon.pause}</svg>
          </button>
          <button type="button" className="sc-btn" aria-label="Next step" onClick={() => run((e) => { e.pause(); e.next(); })}>
            <svg viewBox="0 0 20 20">{Icon.next}</svg>
          </button>
          <div className="sc-track" aria-hidden="true">
            <div className="sc-fill" ref={fillRef} />
          </div>
          <span className="sc-count">
            Step {state.step + 1} of {state.total}
          </span>
        </div>
      )}
    </div>
  );
}
