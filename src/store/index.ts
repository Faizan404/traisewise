import { combineReducers, configureStore, type UnknownAction } from "@reduxjs/toolkit";
import { useDispatch, useSelector, useStore } from "react-redux";
import progress from "./progressSlice";
import quiz from "./quizSlice";
import ui from "./uiSlice";
import { hydrated, persistReducer, persistence } from "./persistence";

const slices = combineReducers({ progress, quiz, ui, persist: persistReducer });
type Slices = ReturnType<typeof slices>;

/** `hydrated` replaces the saved parts of state in one step. */
function rootReducer(state: Slices | undefined, action: UnknownAction): Slices {
  if (hydrated.match(action) && state && action.payload) {
    state = {
      ...state,
      progress: action.payload.progress ?? state.progress,
      quiz: action.payload.quiz ?? state.quiz,
    };
  }
  return slices(state, action);
}

export const makeStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: (getDefault) => getDefault().prepend(persistence.middleware),
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
export const useAppStore = useStore.withTypes<AppStore>();
