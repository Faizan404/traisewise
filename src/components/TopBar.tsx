"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/store";
import { sidebarToggled } from "@/store/uiSlice";
import { BrandMark } from "./BrandMark";

/** `learnHref` and `interviewHref` point at the current live module. */
export function TopBar({ learnHref, interviewHref }: { learnHref: string; interviewHref: string }) {
  const path = usePathname();
  const dispatch = useAppDispatch();
  const open = useAppSelector((s) => s.ui.sidebarOpen);
  const inModule = path.startsWith("/modules/");
  const section = path === "/" ? "home" : path.endsWith("/interview") ? "quiz" : inModule ? "learn" : null;
  const current = (key: string) => (section === key ? ("page" as const) : undefined);

  return (
    <header className={`topbar${inModule ? " has-menu" : ""}`}>
      <div className="topbar-in">
        {inModule && (
          <button className="menu-btn" type="button" aria-expanded={open} aria-controls="lesson-nav" onClick={() => dispatch(sidebarToggled())}>
            Lessons
          </button>
        )}
        <Link className="brand" href="/">
          <BrandMark />
          Tracewise
        </Link>
        <nav className="topnav" aria-label="Main">
          <Link href="/" data-nav="home" className="hide-sm" aria-current={current("home")}>Home</Link>
          <Link href={learnHref} data-nav="learn" aria-current={current("learn")}>Lessons</Link>
          <Link href={interviewHref} data-nav="quiz" aria-current={current("quiz")}>Interview</Link>
        </nav>
      </div>
    </header>
  );
}
