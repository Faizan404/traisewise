import { Sidebar, type SidebarData } from "@/components/Sidebar";
import { getLiveModuleIds, getModuleIndex } from "@/lib/content";

export async function generateStaticParams() {
  return (await getLiveModuleIds()).map((moduleId) => ({ moduleId }));
}

export default async function ModuleLayout({ children, params }: LayoutProps<"/modules/[moduleId]">) {
  const { moduleId } = await params;
  const { module, groups, lessons, totals } = await getModuleIndex(moduleId);
  const byId = new Map(lessons.map((l) => [l.id, l]));
  // The sidebar gets titles only, not full lesson content.
  const data: SidebarData = {
    moduleId,
    title: module.title,
    questions: totals.questions,
    groups: groups.map((g) => ({ id: g.id, title: g.title, tier: g.tier, lessons: g.lessonIds.map((id) => ({ id, title: byId.get(id)!.title })) })),
  };
  return (
    <div className="shell">
      <Sidebar data={data} />
      <main className="main" id="main">{children}</main>
    </div>
  );
}
