import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserId } from "@/lib/auth";
import { readJson } from "@/lib/http";
import {
  getAccessibleProject,
  serializeProject,
  projectInclude,
} from "@/lib/access";

/** Marca/desmarca uma melhoria como concluída. Body: { done } */
export async function PATCH(req, { params }) {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  if (!(await getAccessibleProject(params.id, userId)))
    return NextResponse.json({ error: "Não encontrado" }, { status: 404 });

  const imp = await prisma.improvement.findUnique({ where: { id: params.impId } });
  if (!imp || imp.projectId !== params.id)
    return NextResponse.json({ error: "Melhoria não encontrada" }, { status: 404 });

  const { done } = await readJson(req);
  await prisma.improvement.update({
    where: { id: params.impId },
    data: { done: !!done, doneAt: done ? new Date() : null },
  });

  const project = await prisma.project.findUnique({
    where: { id: params.id },
    include: projectInclude,
  });
  return NextResponse.json(serializeProject(project, userId));
}
