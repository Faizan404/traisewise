import type { Metadata } from "next";
import { Interview } from "@/components/quiz/Interview";
import { getModuleIndex, getQuiz } from "@/lib/content";

export async function generateMetadata({ params }: PageProps<"/modules/[moduleId]/interview">): Promise<Metadata> {
  const { module } = await getModuleIndex((await params).moduleId);
  return { title: `${module.title}: module interview` };
}

export default async function InterviewPage({ params }: PageProps<"/modules/[moduleId]/interview">) {
  const { moduleId } = await params;
  const [index, quiz] = await Promise.all([getModuleIndex(moduleId), getQuiz(moduleId)]);
  return <Interview moduleId={moduleId} moduleTitle={index.module.title} quiz={quiz} lessonIds={index.lessons.map((l) => l.id)} />;
}
