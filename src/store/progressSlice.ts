import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface QuizResult {
  best: number;
  last: number;
  passed: boolean;
}

/** Per module: finished lessons, the last lesson opened and the best interview result. */
export interface ModuleProgress {
  done: Record<string, true>;
  lastLesson: string | null;
  quiz: QuizResult | null;
}

export interface ProgressState {
  modules: Record<string, ModuleProgress>;
}

const initialState: ProgressState = { modules: {} };

const emptyModule = (): ModuleProgress => ({ done: {}, lastLesson: null, quiz: null });
const mod = (s: ProgressState, id: string) => (s.modules[id] ??= emptyModule());

type LessonRef = { moduleId: string; lessonId: string };

const progressSlice = createSlice({
  name: "progress",
  initialState,
  reducers: {
    lessonOpened(state, { payload }: PayloadAction<LessonRef>) {
      mod(state, payload.moduleId).lastLesson = payload.lessonId;
    },
    lessonCompleted(state, { payload }: PayloadAction<LessonRef>) {
      mod(state, payload.moduleId).done[payload.lessonId] = true;
    },
    lessonReopened(state, { payload }: PayloadAction<LessonRef>) {
      delete mod(state, payload.moduleId).done[payload.lessonId];
    },
    quizScored(state, { payload }: PayloadAction<{ moduleId: string; score: number; passMark: number }>) {
      const m = mod(state, payload.moduleId);
      m.quiz = {
        best: Math.max(payload.score, m.quiz?.best ?? 0),
        last: payload.score,
        passed: payload.score >= payload.passMark || !!m.quiz?.passed,
      };
    },
  },
});

export const { lessonOpened, lessonCompleted, lessonReopened, quizScored } = progressSlice.actions;
export default progressSlice.reducer;
