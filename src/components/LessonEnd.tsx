"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppDispatch } from "@/store";
import { useSaved } from "@/store/useSaved";
import { lessonCompleted, lessonReopened } from "@/store/progressSlice";
import { selectIsDone } from "@/store/selectors";

interface LessonEndProps {
  moduleId: string;
  lessonId: string;
  prev: { id: string; title: string } | null;
  next: { id: string; title: string } | null;
}

export function LessonEnd({ moduleId, lessonId, prev, next }: LessonEndProps) {
  const done = useSaved((s) => selectIsDone(s, moduleId, lessonId), false);
  const dispatch = useAppDispatch();
  const router = useRouter();
  const base = `/modules/${moduleId}`;

  const onClick = () => {
    if (done) {
      dispatch(lessonReopened({ moduleId, lessonId }));
      return;
    }
    dispatch(lessonCompleted({ moduleId, lessonId }));
    router.push(next ? `${base}/lessons/${next.id}` : `${base}/interview`);
  };

  return (
    <div className="lesson-end">
      <div>
        <h3>{done ? "Lesson completed" : "Done with this lesson?"}</h3>
        <p>{next ? `Next up: ${next.title}` : "Last lesson. The module interview is next."}</p>
      </div>
      <div className="lesson-end-actions">
        {prev && <Link className="btn btn-quiet" href={`${base}/lessons/${prev.id}`}>Previous</Link>}
        <button type="button" className={`btn ${done ? "btn-quiet" : "btn-primary"}`} onClick={onClick}>
          {done ? "Mark as not done" : "Mark complete and continue"}
        </button>
      </div>
    </div>
  );
}
