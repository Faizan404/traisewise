"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef } from "react";
import type { Question, Quiz } from "@/lib/content/schema";
import { CodeBlock } from "@/components/CodeBlock";
import { Html } from "@/components/Html";
import { useAppDispatch, useAppSelector } from "@/store";
import { quizScored } from "@/store/progressSlice";
import { answerChosen, questionAdvanced, quizCleared, quizStarted } from "@/store/quizSlice";
import { selectDoneCount, selectModuleProgress, selectQuizSession, selectReady } from "@/store/selectors";
import { useSaved } from "@/store/useSaved";
import { ScoreRing } from "./ScoreRing";

type Q = Question & { part: number };
const LETTERS = "ABCD";

interface InterviewProps {
  moduleId: string;
  moduleTitle: string;
  quiz: Quiz;
  lessonIds: string[];
}

const Avatar = () => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="9" r="4" fill="#F2B33D" />
    <path d="M4.5 20c1.2-3.6 4.2-5.5 7.5-5.5s6.3 1.9 7.5 5.5" stroke="#F2B33D" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export function Interview({ moduleId, moduleTitle, quiz, lessonIds }: InterviewProps) {
  const questions = useMemo<Q[]>(() => quiz.parts.flatMap((p, part) => p.questions.map((q) => ({ ...q, part }))), [quiz]);
  const ready = useSaved(selectReady, false);
  const session = useAppSelector((s) => selectQuizSession(s, moduleId));
  const dispatch = useAppDispatch();

  const start = () => {
    dispatch(quizStarted({ moduleId, total: questions.length }));
    window.scrollTo(0, 0);
  };

  if (!ready) return <div className="main-in qz-wrap" aria-busy="true" />;
  if (!session) return <Intro moduleId={moduleId} moduleTitle={moduleTitle} quiz={quiz} total={questions.length} lessonIds={lessonIds} onStart={start} />;
  if (session.index >= questions.length) return <Results moduleId={moduleId} quiz={quiz} questions={questions} answers={session.answers} onRetry={start} />;
  return <Ask moduleId={moduleId} quiz={quiz} questions={questions} index={session.index} answers={session.answers} dispatch={dispatch} />;
}

function Intro({ moduleId, moduleTitle, quiz, total, lessonIds, onStart }: { moduleId: string; moduleTitle: string; quiz: Quiz; total: number; lessonIds: string[]; onStart: () => void }) {
  const best = useSaved((s) => selectModuleProgress(s, moduleId).quiz?.best, undefined);
  const done = useSaved((s) => selectDoneCount(s, moduleId, lessonIds), 0);
  return (
    <div className="main-in qz-wrap qz-intro">
      <div className="crumbs"><Link href={`/modules/${moduleId}`}>{moduleTitle}</Link><span>/</span><span>Module interview</span></div>
      <h1>Your Python interview for AI roles</h1>
      <p className="lede">Picture a real technical interview. The interviewer starts with basics and gets harder as you go. You get feedback after each answer.</p>
      <ol className="qz-parts">
        {quiz.parts.map((p, i) => (
          <li key={p.key}>
            <b>{p.questions.length}</b>
            <div><h4>Part {i + 1}: {p.title}</h4><p>{p.description}</p></div>
            <span className="tag">Beginner to advanced</span>
          </li>
        ))}
      </ol>
      <p className="qz-rules">
        Take about {quiz.minutes} minutes. Score {quiz.passMark} out of {total} ({Math.round((quiz.passMark / total) * 100)}%) to complete the module.{" "}
        {best != null && <>Your best so far is <strong>{best}/{total}</strong>. </>}
        {done < lessonIds.length && `You have finished ${done} of ${lessonIds.length} lessons. You can still start now.`}
      </p>
      <button type="button" className="btn btn-primary" onClick={onStart}>Begin the interview</button>
    </div>
  );
}

function Ask({ moduleId, quiz, questions, index, answers, dispatch }: { moduleId: string; quiz: Quiz; questions: Q[]; index: number; answers: (number | null)[]; dispatch: ReturnType<typeof useAppDispatch> }) {
  const q = questions[index];
  const ans = answers[index];
  const answered = ans != null;
  const last = index === questions.length - 1;
  const nextBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (answered) nextBtn.current?.focus({ preventScroll: true });
  }, [answered]);

  const advance = () => {
    dispatch(questionAdvanced({ moduleId }));
    window.scrollTo(0, 0);
  };

  return (
    <div className="main-in qz-wrap">
      <div className="qz-top">
        <span className="qz-part">Part {q.part + 1}: {quiz.parts[q.part].title}</span>
        <span className="qz-count">Question {index + 1} of {questions.length}</span>
      </div>
      <div className="qz-ticks" aria-hidden="true">
        {questions.map((x, k) => {
          let c = `p${x.part + 1}`;
          if (k === index) c += " is-now";
          else if (answers[k] != null) c += answers[k] === x.answer ? " is-ok" : " is-bad";
          return <i key={k} className={c} />;
        })}
      </div>
      <article className="qz" aria-live="polite">
        <div className="qz-ask">
          <div className="qz-avatar"><Avatar /></div>
          <div className="qz-who"><b>Interviewer</b>{q.level} question</div>
        </div>
        <Html as="p" className="qz-q" html={q.q} />
        {q.code && <CodeBlock code={q.code} />}
        <div className="qz-opts" role="group" aria-label="Answers">
          {q.options.map((o, k) => {
            const c = !answered ? "" : k === q.answer ? "is-right" : k === ans ? "is-wrong" : "is-faded";
            return (
              <button key={k} type="button" className={`qz-opt ${c}`} disabled={answered} onClick={() => dispatch(answerChosen({ moduleId, option: k }))}>
                <span className="ltr">{LETTERS[k]}</span>
                <Html as="span" html={o} />
              </button>
            );
          })}
        </div>
        {answered && (
          <div className={`qz-explain ${ans === q.answer ? "ok" : "bad"}`}>
            <h4>{ans === q.answer ? "Correct" : `Not quite. The answer is ${LETTERS[q.answer]}.`}</h4>
            <Html as="p" html={q.why} />
          </div>
        )}
        <div className="qz-nav">
          <Link className="btn btn-quiet btn-sm" href={`/modules/${moduleId}`}>Save and leave</Link>
          {answered ? (
            <button type="button" className="btn btn-primary" ref={nextBtn} onClick={advance}>{last ? "See my results" : "Next question"}</button>
          ) : (
            <span className="muted" style={{ fontSize: ".92rem" }}>Pick one answer</span>
          )}
        </div>
      </article>
    </div>
  );
}

function Results({ moduleId, quiz, questions, answers, onRetry }: { moduleId: string; quiz: Quiz; questions: Q[]; answers: (number | null)[]; onRetry: () => void }) {
  const dispatch = useAppDispatch();
  const score = questions.reduce((a, q, k) => a + (answers[k] === q.answer ? 1 : 0), 0);
  const total = questions.length;
  const passed = score >= quiz.passMark;
  const recorded = useRef(false);

  // Record the result once, then drop the finished session.
  useEffect(() => {
    if (recorded.current) return;
    recorded.current = true;
    dispatch(quizScored({ moduleId, score, passMark: quiz.passMark }));
  }, [dispatch, moduleId, score, quiz.passMark]);

  const missed = questions.map((q, k) => ({ q, k })).filter(({ q, k }) => answers[k] !== q.answer);

  return (
    <div className="main-in qz-wrap">
      <div className="qz-res-head">
        <ScoreRing score={score} total={total} passed={passed} />
        <div>
          <h1 style={{ fontSize: "clamp(2rem,4vw,2.8rem)", marginBottom: 12 }}>{passed ? "You passed the interview" : "Not there yet"}</h1>
          <p className="lede">
            {passed
              ? "Week 1 is complete. You can explain and use the Python that AI engineering depends on."
              : `You need ${quiz.passMark} to pass. Review the questions you missed below, revisit those lessons, and try again.`}
          </p>
          <div className="hero-actions">
            <button type="button" className="btn btn-primary" onClick={onRetry}>Retake the interview</button>
            <Link className="btn btn-quiet" href={`/modules/${moduleId}`} onClick={() => dispatch(quizCleared({ moduleId }))}>Back to the module</Link>
          </div>
        </div>
      </div>
      <div className="qz-break">
        {quiz.parts.map((p, pi) => {
          const items = questions.map((q, k) => ({ q, k })).filter(({ q }) => q.part === pi);
          const got = items.filter(({ q, k }) => answers[k] === q.answer).length;
          return <div className="stat" key={p.key}><b>{got}/{items.length}</b><span>{p.title}</span></div>;
        })}
      </div>
      {missed.length ? (
        <>
          <h2 style={{ marginBottom: 8 }}>Questions to review</h2>
          <p className="muted">{missed.length} answers to look at again.</p>
          <ol className="qz-review">
            {missed.map(({ q, k }) => (
              <li key={k}>
                <h4>{k + 1}. <Html as="span" html={q.q} /></h4>
                <p className="yours">Your answer: {answers[k] != null ? <Html as="span" html={q.options[answers[k]!]} /> : "skipped"}</p>
                <p className="right">Correct: <Html as="span" html={q.options[q.answer]} /></p>
                <Html as="p" html={q.why} />
              </li>
            ))}
          </ol>
        </>
      ) : (
        <h2>A perfect score. Nothing to review.</h2>
      )}
    </div>
  );
}
