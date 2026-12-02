"use client";

/**
 * Small client islands that show saved progress inside server-rendered pages.
 * Before the store is hydrated they render the "no progress yet" state, which
 * matches the server HTML, so there is no hydration mismatch.
 */
import Link from "next/link";
import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store";
import { useSaved } from "@/store/useSaved";
import { lessonOpened } from "@/store/progressSlice";
import { selectDoneCount, selectIsDone, selectModuleProgress } from "@/store/selectors";

const EMPTY = { done: {}, lastLesson: null, quiz: null } as const;

export function MiniBar({ moduleId, lessonIds }: { moduleId: string; lessonIds: string[] }) {
  const done = useSaved((s) => selectDoneCount(s, moduleId, lessonIds), 0);
  return (
    <div className="minibar">
      <i style={{ width: `${lessonIds.length ? (done / lessonIds.length) * 100 : 0}%` }} />
    </div>
  );
}

export function DoneCount({ moduleId, lessonIds, suffix = "" }: { moduleId: string; lessonIds: string[]; suffix?: string }) {
  const done = useSaved((s) => selectDoneCount(s, moduleId, lessonIds), 0);
  return <>{`${done} of ${lessonIds.length}${suffix}`}</>;
}

/** "Start" or "Continue" link to the right lesson. */
export function ResumeLink({ moduleId, lessonIds, lessonTitles, className, mode }: {
  moduleId: string;
  lessonIds: string[];
  lessonTitles: Record<string, string>;
  className?: string;
  /** last: the lesson opened most recently. next: the first lesson not done yet. */
  mode: "last" | "next";
}) {
  const p = useSaved((s) => selectModuleProgress(s, moduleId), EMPTY);
  const started = Object.keys(p.done).length > 0 || !!p.lastLesson;
  const target = mode === "last" ? (p.lastLesson && lessonIds.includes(p.lastLesson) ? p.lastLesson : lessonIds[0]) : (lessonIds.find((id) => !p.done[id]) ?? lessonIds[0]);
  const label = mode === "last" ? (started ? "Continue learning" : "Start week 1") : started ? `Continue with ${lessonTitles[target]}` : "Start the first lesson";
  return (
    <Link className={className} href={`/modules/${moduleId}/lessons/${target}`}>
      {label}
    </Link>
  );
}

export function WeekStatus({ moduleId, lessonIds }: { moduleId: string; lessonIds: string[] }) {
  const done = useSaved((s) => selectDoneCount(s, moduleId, lessonIds), 0);
  const passed = useSaved((s) => !!selectModuleProgress(s, moduleId).quiz?.passed, false);
  const pct = Math.round((done / lessonIds.length) * 100);
  if (pct === 100 && passed) return <span className="tag tag-done">Completed</span>;
  return <span className="tag tag-live">{pct}% done</span>;
}

export function BestScore({ moduleId, total }: { moduleId: string; total: number }) {
  const best = useSaved((s) => selectModuleProgress(s, moduleId).quiz?.best, undefined);
  return <>{best != null ? `${best}/${total}` : "Not yet"}</>;
}

export function LessonNumber({ moduleId, lessonId, n }: { moduleId: string; lessonId: string; n: number }) {
  const done = useSaved((s) => selectIsDone(s, moduleId, lessonId), false);
  return <span className="n">{done ? "✓" : n}</span>;
}

export function LessonDoneTag({ moduleId, lessonId }: { moduleId: string; lessonId: string }) {
  const done = useSaved((s) => selectIsDone(s, moduleId, lessonId), false);
  return done ? <span className="tag tag-done">Completed</span> : null;
}

/** Remembers the lesson for "Continue learning". Renders nothing. */
export function TrackLesson({ moduleId, lessonId }: { moduleId: string; lessonId: string }) {
  const dispatch = useAppDispatch();
  const ready = useAppSelector((s) => s.persist.ready);
  useEffect(() => {
    if (ready) dispatch(lessonOpened({ moduleId, lessonId }));
  }, [ready, moduleId, lessonId, dispatch]);
  return null;
}
