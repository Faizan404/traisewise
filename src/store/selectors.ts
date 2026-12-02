import { createSelector } from "@reduxjs/toolkit";
import type { RootState } from ".";
import type { ModuleProgress } from "./progressSlice";

const EMPTY: ModuleProgress = { done: {}, lastLesson: null, quiz: null };

export const selectReady = (s: RootState) => s.persist.ready;
export const selectModuleProgress = (s: RootState, moduleId: string): ModuleProgress => s.progress.modules[moduleId] ?? EMPTY;
export const selectIsDone = (s: RootState, moduleId: string, lessonId: string) => !!s.progress.modules[moduleId]?.done[lessonId];
export const selectQuizSession = (s: RootState, moduleId: string) => s.quiz.sessions[moduleId] ?? null;

/** How many of the given lessons are done. Memoised per (module, lesson list). */
export const selectDoneCount = createSelector(
  [(s: RootState, moduleId: string) => s.progress.modules[moduleId]?.done, (_: RootState, __: string, lessonIds: string[]) => lessonIds],
  (done, lessonIds) => (done ? lessonIds.filter((id) => done[id]).length : 0),
);
