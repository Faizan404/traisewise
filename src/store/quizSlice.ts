import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

/** An interview in progress. Saved, so "Save and leave" really resumes later. */
export interface QuizSession {
  index: number;
  answers: (number | null)[];
}

export interface QuizState {
  sessions: Record<string, QuizSession>;
}

const initialState: QuizState = { sessions: {} };

const quizSlice = createSlice({
  name: "quiz",
  initialState,
  reducers: {
    quizStarted(state, { payload }: PayloadAction<{ moduleId: string; total: number }>) {
      state.sessions[payload.moduleId] = { index: 0, answers: Array(payload.total).fill(null) };
    },
    answerChosen(state, { payload }: PayloadAction<{ moduleId: string; option: number }>) {
      const s = state.sessions[payload.moduleId];
      if (s && s.answers[s.index] == null) s.answers[s.index] = payload.option;
    },
    questionAdvanced(state, { payload }: PayloadAction<{ moduleId: string }>) {
      const s = state.sessions[payload.moduleId];
      if (s && s.answers[s.index] != null) s.index += 1;
    },
    quizCleared(state, { payload }: PayloadAction<{ moduleId: string }>) {
      delete state.sessions[payload.moduleId];
    },
  },
});

export const { quizStarted, answerChosen, questionAdvanced, quizCleared } = quizSlice.actions;
export default quizSlice.reducer;
