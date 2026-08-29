import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getUserId } from "@/lib/auth";
import { serializeProject } from "@/lib/access";
import Dashboard from "./Dashboard";

export default async function DashboardPage() {
  const userId = await getUserId();
  if (!userId) redirect("/login");
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) redirect("/login");
  const projects = await prisma.project.findMany({
    where: {
      OR: [{ ownerId: userId }, { members: { some: { userId } } }],
    },
    include: { owner: true, members: { include: { user: true } } },
    orderBy: { updatedAt: "desc" },
  });
  return (
    <Dashboard
      user={{ id: user.id, name: user.name }}
      initialProjects={projects.map((p) => serializeProject(p, userId))}
    />
  );
}
