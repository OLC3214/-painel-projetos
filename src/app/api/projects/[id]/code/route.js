import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserId } from "@/lib/auth";
import { getAccessibleProject, serializeProject } from "@/lib/access";
import { uniqueCode } from "@/lib/code";

const withRelations = {
  owner: true,
  members: { include: { user: true } },
};

/** Gera um novo código de acesso (invalida o anterior). Qualquer membro pode. */
export async function POST(req, { params }) {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  if (!(await getAccessibleProject(params.id, userId)))
    return NextResponse.json({ error: "Não encontrado" }, { status: 404 });

  const updated = await prisma.project.update({
    where: { id: params.id },
    data: { joinCode: await uniqueCode(prisma) },
    include: withRelations,
  });
  return NextResponse.json(serializeProject(updated, userId));
}
