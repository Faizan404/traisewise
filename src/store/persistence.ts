/**
 * Saves progress and quiz sessions to localStorage.
 * The server render has no saved state, so the store starts empty on every page
 * and StoreProvider dispatches `hydrated` with the saved state after mount.
 * Until then `persist.ready` is false and progress-based UI shows its neutral form.
 */
import { createAction, createListenerMiddleware, createSlice, isAnyOf } from "@reduxjs/toolkit";
import type { ProgressState } from "./progressSlice";
import type { QuizState } from "./quizSlice";
import { lessonCompleted, lessonOpened, lessonReopened, quizScored } from "./progressSlice";
import { answerChosen, questionAdvanced, quizCleared, quizStarted } from "./quizSlice";

export const STORAGE_KEY = "tracewise:v2";
const LEGACY_KEY = "tracewise-progress-v1";
const LEGACY_MODULE = "python-essentials";

export interface Saved {
  progress: ProgressState;
  quiz: QuizState;
}

export const hydrated = createAction<Partial<Saved> | null>("persist/hydrated");

const persistSlice = createSlice({
  name: "persist",
  initialState: { ready: false },
  reducers: {},
  extraReducers: (b) => b.addCase(hydrated, (s) => { s.ready = true; }),
});
export const persistReducer = persistSlice.reducer;

/** Read saved state, migrating the old single-module format if that is all there is. */
export function loadSaved(): Partial<Saved> | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as Saved;
    const old = localStorage.getItem(LEGACY_KEY);
    if (!old) return null;
    const v1 = JSON.parse(old) as { done?: Record<string, true>; last?: string | null; quiz?: { best: number; last: number; passed: boolean } | null };
    return {
      progress: { modules: { [LEGACY_MODULE]: { done: v1.done ?? {}, lastLesson: v1.last ?? null, quiz: v1.quiz ?? null } } },
    };
  } catch {
    return null;
  }
}

export const persistence = createListenerMiddleware();

persistence.startListening({
  matcher: isAnyOf(lessonOpened, lessonCompleted, lessonReopened, quizScored, quizStarted, answerChosen, questionAdvanced, quizCleared),
  effect: (_, api) => {
    const s = api.getState() as Saved & { persist: { ready: boolean } };
    if (!s.persist.ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ progress: s.progress, quiz: s.quiz } satisfies Saved));
    } catch {
      /* storage full or blocked: progress just won't survive a reload */
    }
  },
});
