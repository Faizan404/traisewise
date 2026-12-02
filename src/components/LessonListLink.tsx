"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useSaved } from "@/store/useSaved";
import { selectIsDone } from "@/store/selectors";

/** A lesson row on the module page; adds the done style from saved progress. */
export function LessonListLink({ moduleId, lessonId, children }: { moduleId: string; lessonId: string; children: ReactNode }) {
  const done = useSaved((s) => selectIsDone(s, moduleId, lessonId), false);
  return (
    <Link href={`/modules/${moduleId}/lessons/${lessonId}`} className={done ? "is-done" : undefined}>
      {children}
    </Link>
  );
}
