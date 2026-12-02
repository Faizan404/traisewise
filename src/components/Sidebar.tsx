"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store";
import { selectModuleProgress } from "@/store/selectors";
import { useSaved } from "@/store/useSaved";
import { sidebarClosed } from "@/store/uiSlice";

export interface SidebarData {
  moduleId: string;
  title: string;
  questions: number;
  groups: { id: string; title: string; tier: number; lessons: { id: string; title: string }[] }[];
}

export function Sidebar({ data }: { data: SidebarData }) {
  const { moduleId, title, questions, groups } = data;
  const path = usePathname();
  const dispatch = useAppDispatch();
  const open = useAppSelector((s) => s.ui.sidebarOpen);
  const progress = useSaved((s) => selectModuleProgress(s, moduleId), { done: {}, lastLesson: null, quiz: null });
  const base = `/modules/${moduleId}`;
  const total = groups.reduce((a, g) => a + g.lessons.length, 0);
  const done = groups.reduce((a, g) => a + g.lessons.filter((l) => progress.done[l.id]).length, 0);

  // Close the mobile drawer whenever the route changes.
  useEffect(() => {
    dispatch(sidebarClosed());
  }, [path, dispatch]);

  const item = (href: string, label: string, isDone: boolean) => (
    <li key={href}>
      <Link href={href} className={isDone ? "is-done" : undefined} aria-current={path === href ? "page" : undefined}>
        <span className="chk" aria-hidden="true">✓</span>
        <span>{label}</span>
      </Link>
    </li>
  );

  return (
    <aside className={`side${open ? " is-open" : ""}`} id="lesson-nav" aria-label="Lessons">
      <div className="side-head">
        <Link href={base}>
          <h3>{title}</h3>
        </Link>
        <div className="side-prog">
          <div className="minibar"><i style={{ width: `${(done / total) * 100}%` }} /></div>
          <span>{done} of {total}</span>
        </div>
      </div>
      {groups.map((g) => (
        <div key={g.id}>
          <div className="side-group">Tier {g.tier}: {g.title}</div>
          <ul className="side-list">{g.lessons.map((l) => item(`${base}/lessons/${l.id}`, l.title, !!progress.done[l.id]))}</ul>
        </div>
      ))}
      <ul className="side-list side-quiz">{item(`${base}/interview`, `Module interview: ${questions} questions`, !!progress.quiz?.passed)}</ul>
    </aside>
  );
}
